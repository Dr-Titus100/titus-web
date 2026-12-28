// Run with: node --test worker/test/
// Checks the rules for open meeting times, the Google calendar calls and the /api/booking/slots endpoint.
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { RULES, openSlots, fromZoned, zoned, merge } from "../booking/slots.js";
import { busyTimes, accessToken, forgetToken, GoogleAuthError, calendarIds } from "../booking/google.js";
import { slots, bookingsTable, forgetBusy, heldBookings } from "../booking/index.js";

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const boise = (y, m, d, h, min = 0) => fromZoned(y, m, d, h * 60 + min, "America/Boise");
const iso = (ms) => new Date(ms).toISOString();
const day = (days, date) => days.find((d) => d.date === date);

// Monday 4 January 2027, 9 am in Boise (Mountain Standard Time, UTC-7).
const NOW = boise(2027, 1, 4, 9);

test("Boise times convert both ways, in winter and in summer", () => {
  assert.equal(iso(boise(2027, 1, 6, 8)), "2027-01-06T15:00:00.000Z");
  assert.equal(iso(boise(2027, 7, 6, 8)), "2027-07-06T14:00:00.000Z");
  const z = zoned(boise(2027, 3, 15, 16, 45), "America/Boise");
  assert.deepEqual([z.year, z.month, z.day, z.hour, z.minute, z.weekday], [2027, 3, 15, 16, 45, 1]);
});

test("a free day offers every quarter hour from 8 am, ending by 5 pm", () => {
  const days = openSlots({ now: NOW, length: 60 });
  const thu = day(days, "2027-01-07");
  assert.equal(iso(thu.slots[0]), iso(boise(2027, 1, 7, 8)));
  assert.equal(iso(thu.slots.at(-1)), iso(boise(2027, 1, 7, 16)));
  assert.equal(thu.slots.length, 33);
  const short = day(openSlots({ now: NOW, length: 15 }), "2027-01-07");
  assert.equal(iso(short.slots.at(-1)), iso(boise(2027, 1, 7, 16, 45)));
});

test("Sundays are never bookable and Saturdays are", () => {
  const days = openSlots({ now: NOW, length: 30 });
  assert.equal(day(days, "2027-01-10"), undefined);
  assert.ok(day(days, "2027-01-09").slots.length > 0);
});

test("nothing opens within 48 hours", () => {
  const days = openSlots({ now: NOW, length: 30 });
  assert.deepEqual(day(days, "2027-01-04").slots, []);
  assert.deepEqual(day(days, "2027-01-05").slots, []);
  const wed = day(days, "2027-01-06");
  assert.equal(iso(wed.slots[0]), iso(boise(2027, 1, 6, 9)));
});

test("the window runs to the same date next month", () => {
  const days = openSlots({ now: NOW, length: 30 });
  assert.equal(days.at(-1).date, "2027-02-04");
  // 31 January has no 31 February, so the window ends on the last day of February.
  const late = openSlots({ now: boise(2027, 1, 31, 9), length: 30 });
  assert.equal(late.at(-1).date, "2027-02-27");
});

test("a busy time blocks its slots plus a 10 minute buffer on each side", () => {
  const busy = [{ start: boise(2027, 1, 6, 10), end: boise(2027, 1, 6, 11) }];
  const wed = day(openSlots({ now: NOW, length: 30, busy }), "2027-01-06").slots.map(iso);
  // 9:30 to 10:00 would end inside the buffer before 10:00, and 11:00 would start inside the buffer after.
  assert.ok(wed.includes(iso(boise(2027, 1, 6, 9, 15))));
  assert.ok(!wed.includes(iso(boise(2027, 1, 6, 9, 30))));
  assert.ok(!wed.includes(iso(boise(2027, 1, 6, 10, 30))));
  assert.ok(!wed.includes(iso(boise(2027, 1, 6, 11))));
  assert.ok(wed.includes(iso(boise(2027, 1, 6, 11, 15))));
});

test("bookings from the site block their time, and three in a day close the day", () => {
  const b = (h) => ({ start: boise(2027, 1, 7, h), end: boise(2027, 1, 7, h, 30) });
  const two = day(openSlots({ now: NOW, length: 30, bookings: [b(9), b(13)] }), "2027-01-07").slots.map(iso);
  assert.ok(!two.includes(iso(boise(2027, 1, 7, 9))));
  assert.ok(two.includes(iso(boise(2027, 1, 7, 11))));
  const three = day(openSlots({ now: NOW, length: 30, bookings: [b(9), b(11), b(13)] }), "2027-01-07");
  assert.deepEqual(three.slots, []);
});

test("an all-day event closes the day", () => {
  const busy = [{ start: Date.parse("2027-01-08T07:00:00Z"), end: Date.parse("2027-01-09T07:00:00Z") }];
  assert.deepEqual(day(openSlots({ now: NOW, length: 15, busy }), "2027-01-08").slots, []);
});

test("the clock change in March keeps 8 am at 8 am", () => {
  const days = openSlots({ now: boise(2027, 3, 10, 9), length: 30 });
  assert.equal(iso(day(days, "2027-03-13").slots[0]), "2027-03-13T15:00:00.000Z");
  assert.equal(iso(day(days, "2027-03-15").slots[0]), "2027-03-15T14:00:00.000Z");
});

test("lengths other than 15, 30, 45 and 60 minutes are refused", () => {
  assert.throws(() => openSlots({ now: NOW, length: 90 }), RangeError);
  assert.deepEqual(RULES.lengths, [15, 30, 45, 60]);
});

test("merge joins overlapping and touching intervals", () => {
  assert.deepEqual(merge([{ start: 5, end: 8 }, { start: 1, end: 3 }, { start: 3, end: 4 }, { start: 7, end: 9 }]),
    [{ start: 1, end: 4 }, { start: 5, end: 9 }]);
});

// A stand-in for Google: the token endpoint and freeBusy.
function fakeGoogle({ busy = {}, tokenError = null, calendarError = null } = {}) {
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push({ url, init });
    if (url.includes("oauth2")) {
      if (tokenError) return new Response(JSON.stringify({ error: tokenError }), { status: 400 });
      return new Response(JSON.stringify({ access_token: "tok", expires_in: 3600 }));
    }
    const ids = JSON.parse(init.body).items.map((i) => i.id);
    const calendars = {};
    for (const id of ids) calendars[id] = id === calendarError ? { errors: [{ reason: "notFound" }] } : { busy: busy[id] || [] };
    return new Response(JSON.stringify({ calendars }));
  };
  return { fetcher, calls };
}
const ENV = { GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret", GOOGLE_REFRESH_TOKEN: "refresh", GOOGLE_CALENDAR_IDS: "primary, bsu@import.calendar.google.com" };

test("busy times come from every calendar listed", async () => {
  forgetToken();
  const g = fakeGoogle({ busy: {
    primary: [{ start: "2027-01-06T17:00:00Z", end: "2027-01-06T18:00:00Z" }],
    "bsu@import.calendar.google.com": [{ start: "2027-01-07T16:00:00Z", end: "2027-01-07T16:30:00Z" }],
  } });
  const busy = await busyTimes(ENV, NOW, NOW + 10 * 24 * HOUR, g.fetcher);
  assert.equal(busy.length, 2);
  assert.deepEqual(JSON.parse(g.calls[1].init.body).items, [{ id: "primary" }, { id: "bsu@import.calendar.google.com" }]);
  assert.equal(g.calls[1].init.headers.Authorization, "Bearer tok");
});

test("the access token is reused until it nearly runs out", async () => {
  forgetToken();
  const g = fakeGoogle();
  await accessToken(ENV, g.fetcher, 0);
  await accessToken(ENV, g.fetcher, 30 * MIN);
  assert.equal(g.calls.length, 1);
  await accessToken(ENV, g.fetcher, 60 * MIN);
  assert.equal(g.calls.length, 2);
});

test("an expired sign-in is reported as a GoogleAuthError", async () => {
  forgetToken();
  await assert.rejects(busyTimes(ENV, 0, 1, fakeGoogle({ tokenError: "invalid_grant" }).fetcher), GoogleAuthError);
});

test("a calendar Google can't read fails the lookup", async () => {
  forgetToken();
  await assert.rejects(busyTimes(ENV, 0, 1, fakeGoogle({ calendarError: "bsu@import.calendar.google.com" }).fetcher), /can't read calendar/);
});

test("calendar ids default to the Gmail calendar", () => {
  assert.deepEqual(calendarIds({}), ["primary"]);
  assert.deepEqual(calendarIds({ GOOGLE_CALENDAR_IDS: " a , ,b " }), ["a", "b"]);
});

// A small D1 stand-in on top of Node's built-in SQLite.
function fakeD1() {
  const sql = new DatabaseSync(":memory:");
  const stmt = (q, args = []) => ({
    bind: (...a) => stmt(q, a),
    all: async () => ({ results: sql.prepare(q).all(...args) }),
    first: async () => sql.prepare(q).get(...args) ?? null,
    run: async () => { const r = sql.prepare(q).run(...args); return { meta: { changes: Number(r.changes) } }; },
  });
  return { sql, prepare: (q) => stmt(q), batch: async (list) => Promise.all(list.map((s) => s.all())) };
}
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...extra } });

function setup(envExtra = {}, google = fakeGoogle()) {
  forgetToken();
  forgetBusy();
  const d1 = fakeD1();
  const sent = [];
  const env = { ...ENV, NOTIFY_TO: "owner@example.com", NOTIFY_EMAIL: { send: async (m) => sent.push(m) }, ...envExtra };
  const helpers = { db: async () => d1, json, overLimit: async () => false, ip: () => "1.2.3.4", notifyFrom: { email: "comments@example.com" } };
  const waits = [];
  const ctx = { waitUntil: (p) => waits.push(p) };
  const call = (length, at = NOW) => slots(new Request(`https://example.com/api/booking/slots${length ? `?length=${length}` : ""}`), new URL(`https://example.com/api/booking/slots${length ? `?length=${length}` : ""}`), env, ctx, helpers, google.fetcher, at);
  return { d1, sent, waits, call, env, google };
}

test("the endpoint lists open times by date, skipping calendar and site bookings", async () => {
  const google = fakeGoogle({ busy: { primary: [{ start: iso(boise(2027, 1, 6, 8)), end: iso(boise(2027, 1, 6, 12)) }] } });
  const s = setup({}, google);
  await bookingsTable(s.d1);
  s.d1.sql.prepare("INSERT INTO bookings (start_at, end_at, length, status, created_at) VALUES (?, ?, 30, 'pending', 'x')")
    .run(boise(2027, 1, 6, 14), boise(2027, 1, 6, 14, 30));
  const res = await s.call(30);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.timeZone, "America/Boise");
  const wed = day(body.days, "2027-01-06").slots;
  assert.equal(wed[0], iso(boise(2027, 1, 6, 12, 15)));
  assert.ok(!wed.includes(iso(boise(2027, 1, 6, 14))));
  assert.ok(wed.includes(iso(boise(2027, 1, 6, 15))));
});

test("an unconfirmed booking holds its time only until hold_until", async () => {
  const s = setup();
  await bookingsTable(s.d1);
  const ins = s.d1.sql.prepare("INSERT INTO bookings (start_at, end_at, length, status, hold_until, created_at) VALUES (?, ?, 30, 'unconfirmed', ?, 'x')");
  ins.run(boise(2027, 1, 6, 9), boise(2027, 1, 6, 9, 30), NOW + 10 * MIN);
  ins.run(boise(2027, 1, 6, 11), boise(2027, 1, 6, 11, 30), NOW - MIN);
  s.d1.sql.prepare("INSERT INTO bookings (start_at, end_at, length, status, created_at) VALUES (?, ?, 30, 'declined', 'x')")
    .run(boise(2027, 1, 6, 13), boise(2027, 1, 6, 13, 30));
  const held = await heldBookings(s.d1, NOW, NOW);
  assert.deepEqual(held.map((b) => iso(b.start)), [iso(boise(2027, 1, 6, 9))]);
});

test("the endpoint refuses other lengths and defaults to 30 minutes", async () => {
  const s = setup();
  assert.equal((await s.call(90)).status, 400);
  const res = await s.call();
  assert.equal((await res.json()).length, 30);
});

test("without the Google secrets, booking is paused", async () => {
  const s = setup({ GOOGLE_REFRESH_TOKEN: "" });
  const res = await s.call(30);
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: "paused" });
});

test("an expired Google sign-in pauses booking and emails Titus once a day", async () => {
  const s = setup({}, fakeGoogle({ tokenError: "invalid_grant" }));
  const res = await s.call(30);
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: "paused" });
  await Promise.all(s.waits);
  assert.equal(s.sent.length, 1);
  assert.match(s.sent[0].subject, /Booking is paused/);
  assert.equal(s.sent[0].to, "owner@example.com");
  await s.call(30);
  await Promise.all(s.waits);
  assert.equal(s.sent.length, 1);
});

test("busy times are reused for a minute across lengths and later requests", async () => {
  const s = setup();
  await s.call(30, NOW);
  await s.call(60, NOW + 1000);
  await s.call(15, NOW + 30 * 1000);
  assert.equal(s.google.calls.filter((c) => c.url.includes("freeBusy")).length, 1);
  await s.call(30, NOW + 61 * 1000);
  assert.equal(s.google.calls.filter((c) => c.url.includes("freeBusy")).length, 2);
});

test("several failed requests at once send only one sign-in email", async () => {
  const s = setup({}, fakeGoogle({ tokenError: "invalid_grant" }));
  await Promise.all([1, 2, 3, 4, 5].map(() => s.call(30)));
  await Promise.all(s.waits);
  assert.equal(s.sent.length, 1);
  // A day later it may send again.
  await s.call(30, NOW + 24 * HOUR + 1);
  await Promise.all(s.waits);
  assert.equal(s.sent.length, 2);
});
