// Busy times from Titus's Google calendars. Google answers with start and end times only: no event
// titles, guests or notes ever reach the Worker.
//
// Secrets, set in the Cloudflare dashboard (see docs/booking-setup.md):
//   GOOGLE_CLIENT_ID       the OAuth client from Titus's Google Cloud project
//   GOOGLE_CLIENT_SECRET   that client's secret
//   GOOGLE_REFRESH_TOKEN   made once by scripts/google-calendar-auth.mjs, when Titus signs in
//   GOOGLE_CALENDAR_IDS    optional, the calendars to check, separated by commas. "primary" is the Gmail
//                          calendar. A subscribed calendar, such as the Boise State one, has an id that ends
//                          in @import.calendar.google.com. Left out, only "primary" is checked.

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
