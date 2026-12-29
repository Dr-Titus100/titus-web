// Busy times from Titus's Google calendars. Google answers with start and end times only: no event
// titles, guests or notes ever reach the Worker.
//
// Secrets, set in the Cloudflare dashboard (see docs/booking-setup.md):
//   GOOGLE_CLIENT_ID       the OAuth client from Titus's Google Cloud project
//   GOOGLE_CLIENT_SECRET   that client's secret
//   GOOGLE_REFRESH_TOKEN   made once by scripts/google-calendar-auth.mjs, when Titus signs in
//   GOOGLE_CALENDAR_IDS    optional, the calendars to check, separated by commas. "primary" is the Gmail
//                          calendar. Another Google calendar shared with that Gmail (free/busy is enough)
//                          is checked by its id, which for an account's main calendar is its email address.
//                          A calendar added from an Outlook link has an id that ends in
//                          @import.calendar.google.com. Left out, only "primary" is checked.

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const FREEBUSY_URL = "https://www.googleapis.com/calendar/v3/freeBusy";

// Google's answer when the sign-in has expired or been revoked. The booking page then pauses.
export class GoogleAuthError extends Error {}

export const googleReady = (env) => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REFRESH_TOKEN);

export const calendarIds = (env) => {
  const ids = String(env.GOOGLE_CALENDAR_IDS || "primary").split(",").map((s) => s.trim()).filter(Boolean);
  return ids.length ? ids : ["primary"];
};

// An access token lasts about an hour. One Worker instance keeps it until a minute before it runs out.
let cached = null;
export function forgetToken() { cached = null; }

export async function accessToken(env, fetcher = fetch, now = Date.now()) {
  if (cached && cached.refresh === env.GOOGLE_REFRESH_TOKEN && cached.until > now) return cached.token;
  const res = await fetcher(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      refresh_token: env.GOOGLE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    // invalid_grant means the refresh token no longer works: Titus has to sign in again.
    if (data.error === "invalid_grant" || res.status === 401) throw new GoogleAuthError(data.error || `token ${res.status}`);
    throw new Error(`Google token request failed: ${res.status} ${data.error || ""}`.trim());
  }
  cached = { token: data.access_token, refresh: env.GOOGLE_REFRESH_TOKEN, until: now + Math.max(0, (data.expires_in || 3600) - 60) * 1000 };
  return cached.token;
}

// Busy intervals [{ start, end }] in milliseconds between two instants, across every calendar in
// GOOGLE_CALENDAR_IDS. A calendar Google can't read makes the whole call fail, so a missing calendar
// never shows Titus as free when he isn't.
export async function busyTimes(env, timeMin, timeMax, fetcher = fetch) {
  const token = await accessToken(env, fetcher);
  const ids = calendarIds(env);
  const res = await fetcher(FREEBUSY_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      timeMin: new Date(timeMin).toISOString(),
      timeMax: new Date(timeMax).toISOString(),
      items: ids.map((id) => ({ id })),
    }),
  });
  if (res.status === 401) { forgetToken(); throw new GoogleAuthError("freeBusy 401"); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Google freeBusy failed: ${res.status}`);
  const out = [];
  for (const id of ids) {
    const cal = data.calendars && data.calendars[id];
    if (!cal || (cal.errors && cal.errors.length)) {
      throw new Error(`Google can't read calendar ${id === "primary" ? "primary" : "#" + ids.indexOf(id)}: ${cal && cal.errors ? cal.errors.map((e) => e.reason).join(", ") : "missing"}`);
    }
    for (const b of cal.busy || []) out.push({ start: Date.parse(b.start), end: Date.parse(b.end) });
  }
  return out;
}

const EVENTS_URL = "https://www.googleapis.com/calendar/v3/calendars/primary/events";

async function calendarCall(env, url, init, fetcher) {
  const token = await accessToken(env, fetcher);
  const res = await fetcher(url, { ...init, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) } });
  if (res.status === 401) { forgetToken(); throw new GoogleAuthError(`calendar ${res.status}`); }
  return res;
}

// Adds an approved meeting to Titus's Gmail calendar with the visitor and their guests invited. sendUpdates=all
// makes Google email the invitation, so they get it from Google and Titus has it in his calendar.
//   event: { id, summary, description, start, end (ms), attendee (email), guests (more emails), meet (true for a new Meet link), location }
// The id is chosen by the caller (lowercase letters a to v and digits), so a retry can't make a second event.
// If Google already has an event with that id, an earlier try added it, and this brings its description up to date.
// Returns { id, meetLink }.
export async function createEvent(env, event, fetcher = fetch) {
  const body = {
    ...(event.id ? { id: event.id } : {}),
    summary: event.summary,
    description: event.description,
    start: { dateTime: new Date(event.start).toISOString() },
    end: { dateTime: new Date(event.end).toISOString() },
    attendees: [event.attendee, ...(event.guests || [])].map((email) => ({ email })),
    // Guests can't add more guests or see who else is invited.
    guestsCanInviteOthers: false,
    guestsCanSeeOtherGuests: false,
    reminders: { useDefault: true },
    ...(event.location ? { location: event.location } : {}),
    ...(event.meet ? { conferenceData: { createRequest: { requestId: event.requestId, conferenceSolutionKey: { type: "hangoutsMeet" } } } } : {}),
  };
  let res = await calendarCall(env, `${EVENTS_URL}?sendUpdates=all&conferenceDataVersion=1`, { method: "POST", body: JSON.stringify(body) }, fetcher);
  if (res.status === 409 && event.id) {
    res = await calendarCall(env, `${EVENTS_URL}/${encodeURIComponent(event.id)}?sendUpdates=none`, { method: "PATCH", body: JSON.stringify({ description: event.description }) }, fetcher);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) throw new Error(`Google event insert failed: ${res.status}`);
  const meetLink = data.hangoutLink || (data.conferenceData && (data.conferenceData.entryPoints || []).find((e) => e.entryPointType === "video")?.uri) || "";
  return { id: data.id, meetLink };
}

// Removes a meeting and has Google email the cancellation to the guest. A meeting that is already gone counts as removed.
export async function deleteEvent(env, id, fetcher = fetch) {
  const res = await calendarCall(env, `${EVENTS_URL}/${encodeURIComponent(id)}?sendUpdates=all`, { method: "DELETE" }, fetcher);
  if (!res.ok && res.status !== 404 && res.status !== 410) throw new Error(`Google event delete failed: ${res.status}`);
}

// Sends a plain-text email from Titus's Gmail account, for messages to visitors that Cloudflare's free plan
// can't send. Needs the gmail.send permission from the sign-in. Throws GmailScopeError when the sign-in
// was made before that permission was added.
export class GmailScopeError extends Error {}
const b64 = (bytes) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const utf8 = (s) => new TextEncoder().encode(s);
export async function sendGmail(env, { to, subject, text }, fetcher = fetch) {
  if (/[\r\n]/.test(to) || /[\r\n]/.test(subject)) throw new Error("bad header");
  const body = b64(utf8(text)).replace(/.{76}/g, "$&\r\n");
  const raw = [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${b64(utf8(subject))}?=`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    body,
  ].join("\r\n");
  const encoded = b64(utf8(raw)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const res = await calendarCall(env, "https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { method: "POST", body: JSON.stringify({ raw: encoded }) }, fetcher);
  if (res.status === 403) throw new GmailScopeError("gmail.send not granted");
  if (!res.ok) throw new Error(`Gmail send failed: ${res.status}`);
}
