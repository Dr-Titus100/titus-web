// The booking API behind the Book me page.
//
//   GET /api/booking/slots?length=30   open start times for a meeting of 15, 30, 45 or 60 minutes,
//                                      grouped by date in Boise, for today through the same date next month
//
// It reads busy times from Titus's Google calendars (google.js) and the bookings already made on the
// site (the bookings table), then applies the rules in slots.js. When Google isn't set up, or its sign-in
// has expired, it answers 503 with { error: "paused" }, so the page can say booking is paused and point
// to the contact form. An expired sign-in also sends Titus an email, at most once a day.
//
// The bookings table lives in the same D1 database as the comments. It is created here, ready for the
// booking form that comes next. A booking holds its time while it is:
//   unconfirmed  the visitor hasn't clicked the link in the confirmation email yet, until hold_until
//   pending      confirmed by the visitor, waiting for Titus to approve or decline it
//   approved     Titus approved it and the invitations went out
// declined, cancelled and expired bookings free their time. Rows are never deleted by the Worker.

import { RULES, openSlots } from "./slots.js";
import { GoogleAuthError, busyTimes, googleReady } from "./google.js";

const DAY = 24 * 60 * 60 * 1000;
// One Worker instance reuses Google's busy times for this long, so a visitor flipping between lengths
// doesn't call Google each time. The booking itself checks Google again before it saves.
const BUSY_CACHE_MS = 60 * 1000;
const ALERT_EVERY_MS = DAY;

// The databases whose tables exist already, so each Worker instance creates them once.
const tablesReady = new WeakSet();
export async function bookingsTable(d1) {
  if (tablesReady.has(d1)) return;
  await d1.batch([
    d1.prepare(`CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      start_at INTEGER NOT NULL,
      end_at INTEGER NOT NULL,
      length INTEGER NOT NULL CHECK (length IN (15, 30, 45, 60)),
      status TEXT NOT NULL CHECK (status IN ('unconfirmed', 'pending', 'approved', 'declined', 'cancelled', 'expired')),
      platform TEXT CHECK (platform IN ('meet', 'zoom', 'teams')),
      name TEXT,
      email TEXT,
      topic TEXT,
      guests TEXT,
      comments TEXT,
      lang TEXT,
      hold_until INTEGER,
      created_at TEXT NOT NULL
    )`),
    d1.prepare("CREATE INDEX IF NOT EXISTS bookings_by_time ON bookings (status, start_at)"),
    // Small facts the booking code keeps between requests, such as when the last alert email went out.
    d1.prepare("CREATE TABLE IF NOT EXISTS booking_state (key TEXT PRIMARY KEY, value TEXT NOT NULL)"),
  ]);
  tablesReady.add(d1);
}

// Bookings that still hold their time and end after `from`, as [{ start, end }] in milliseconds.
export async function heldBookings(d1, from, now = Date.now()) {
  const { results } = await d1.prepare(`SELECT start_at AS start, end_at AS end FROM bookings
    WHERE end_at > ? AND (status IN ('pending', 'approved') OR (status = 'unconfirmed' AND hold_until > ?))`)
    .bind(from, now).all();
  return results;
}

// The meeting platforms a visitor can pick. Google Meet makes a new link for each meeting. Zoom and
// Teams use Titus's fixed links, kept in the ZOOM_LINK and TEAMS_LINK secrets, and are off without them.
const PLATFORMS = ["meet", "zoom", "teams"];
export const platformsOn = (env) => PLATFORMS.filter((p) => p === "meet" || (p === "zoom" && env.ZOOM_LINK) || (p === "teams" && env.TEAMS_LINK));

let busyCache = null;
export function forgetBusy() { busyCache = null; }

async function cachedBusy(env, from, to, fetcher, now) {
  if (busyCache && busyCache.from <= from && busyCache.to >= to && busyCache.until > now) return busyCache.busy;
  // Ask for a day more than needed, so requests in the next minute, whose window ends a little later,
  // still fall inside what is cached.
  const end = to + DAY;
  const busy = await busyTimes(env, from, end, fetcher);
  busyCache = { from, to: end, busy, until: now + BUSY_CACHE_MS };
  return busy;
}

// helpers: { db, json, overLimit, ip, notifyFrom }, passed in by worker/index.js. fetcher and now are for tests.
export async function slots(request, url, env, ctx, helpers, fetcher = fetch, now = Date.now()) {
  const { db, json, overLimit, ip } = helpers;
  if (await overLimit(env.BOOKING_LIMIT, ip(request))) return json({ error: "rate" }, 429, { "Retry-After": "60" });
  const length = Number(url.searchParams.get("length") || 30);
  if (!RULES.lengths.includes(length)) return json({ error: "length", lengths: RULES.lengths }, 400);
  if (!googleReady(env)) return json({ error: "paused" }, 503);
  const d1 = await db(env);
  if (!d1) return json({ error: "unavailable" }, 503);
  await bookingsTable(d1);

  // Ask Google for the whole window once: from now to a few days past next month.
  const from = now;
  const to = now + 35 * DAY;
  let busy;
  try {
    busy = await cachedBusy(env, from, to, fetcher, now);
  } catch (err) {
    if (err instanceof GoogleAuthError) {
      if (ctx && ctx.waitUntil) ctx.waitUntil(alertSignIn(env, d1, helpers.notifyFrom, now));
      return json({ error: "paused" }, 503);
    }
    throw err;
  }
  const bookings = await heldBookings(d1, from, now);
  const days = openSlots({ now, length, busy, bookings }).map((d) => ({
    date: d.date,
    slots: d.slots.map((ms) => new Date(ms).toISOString()),
  }));
  return json({ timeZone: RULES.timeZone, length, lengths: RULES.lengths, platforms: platformsOn(env), days });
}

// Tells Titus that the Google sign-in stopped working, at most once a day.
export async function alertSignIn(env, d1, from, now = Date.now()) {
  if (!env.NOTIFY_EMAIL || !env.NOTIFY_TO || !from) return;
  try {
    // One statement claims the alert, so when several requests fail at once only one of them sends it.
    const claim = await d1.prepare(`INSERT INTO booking_state (key, value) VALUES ('signin_alert', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE CAST(booking_state.value AS INTEGER) <= ?`)
      .bind(String(now), now - ALERT_EVERY_MS).run();
    if (!claim.meta || claim.meta.changes !== 1) return;
    await env.NOTIFY_EMAIL.send({
      to: env.NOTIFY_TO,
      from: { email: from.email, name: "titusnyarkonde.com bookings" },
      subject: "Booking is paused: Google sign-in needs renewing",
      text: [
        "The Book me page can't read your Google calendar, so it shows \"booking is paused\" and points visitors to the contact form.",
        "",
        "To fix it, run scripts/google-calendar-auth.mjs again and save the new GOOGLE_REFRESH_TOKEN secret in Cloudflare.",
        "The steps are in docs/booking-setup.md.",
      ].join("\n"),
    });
  } catch (err) {
    console.error("booking alert email failed", err && err.message);
  }
}
