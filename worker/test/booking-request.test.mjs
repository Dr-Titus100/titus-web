// Run with: node --test worker/test/
// Checks booking requests, Titus's approval and the visitor's cancel link.
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { fromZoned } from "../booking/slots.js";
import { forgetToken } from "../booking/google.js";
import { forgetBusy } from "../booking/index.js";
import { requestBooking, decide, cancel } from "../booking/request.js";

const MIN = 60 * 1000;
const boise = (y, m, d, h, min = 0) => fromZoned(y, m, d, h * 60 + min, "America/Boise");
const iso = (ms) => new Date(ms).toISOString();
const NOW = boise(2027, 1, 4, 9);
const SITE = "https://example.com";

function fakeD1() {
  const sql = new DatabaseSync(":memory:");
  const stmt = (q, args = []) => ({
    bind: (...a) => stmt(q, a),
    all: async () => ({ results: sql.prepare(q).all(...args) }),
    first: async () => sql.prepare(q).get(...args) ?? null,
    run: async () => { const r = sql.prepare(q).run(...args); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
  });
  return { sql, prepare: (q) => stmt(q), batch: async (list) => Promise.all(list.map((s) => s.all())) };
}

function fakeGoogle({ busy = [] } = {}) {
  const calls = [];
  const fetcher = async (url, init = {}) => {
    calls.push({ url, init });
    if (url.includes("oauth2")) return new Response(JSON.stringify({ access_token: "tok", expires_in: 3600 }));
    if (url.includes("freeBusy")) return new Response(JSON.stringify({ calendars: { primary: { busy } } }));
    if (url.includes("/events") && init.method === "POST") return new Response(JSON.stringify({ id: "ev1", hangoutLink: "https://meet.google.com/abc" }));
    if (url.includes("/events/") && init.method === "DELETE") return new Response(null, { status: 204 });
    return new Response("{}", { status: 404 });
  };
  return { fetcher, calls };
}

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

function setup({ env = {}, google = fakeGoogle(), turnstileOk = true } = {}) {
  forgetToken();
  forgetBusy();
  const d1 = fakeD1();
  const sent = [];
  const fullEnv = {
    GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "s", GOOGLE_REFRESH_TOKEN: "r",
    ZOOM_LINK: "https://zoom.example/j/1", TEAMS_LINK: "https://teams.example/meet/1",
    NOTIFY_TO: "owner@example.com", NOTIFY_EMAIL: { send: async (m) => sent.push(m) },
    TURNSTILE_SECRET: "ts", ...env,
  };
  const helpers = {
    db: async () => d1, json, overLimit: async () => false, ip: () => "1.2.3.4",
    turnstile: async () => turnstileOk, notifyFrom: { email: "comments@example.com" },
  };
  const ctx = { waits: [], waitUntil(p) { this.waits.push(p); } };
  const ask = async (body, at = NOW) => {
    const req = new Request(`${SITE}/api/booking/request`, { method: "POST", headers: { "Content-Type": "application/json", Origin: SITE }, body: JSON.stringify(body) });
    const res = await requestBooking(req, new URL(req.url), fullEnv, ctx, helpers, google.fetcher, at);
    await Promise.all(ctx.waits);
    return res;
  };
  const visit = async (fn, path, form, at = NOW) => {
    const url = new URL(`${SITE}${path}`);
    const req = form
      ? new Request(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: SITE }, body: new URLSearchParams(form).toString() })
      : new Request(url);
    const res = await fn(req, url, fullEnv, ctx, helpers, google.fetcher, at);
    await Promise.all(ctx.waits);
    return res;
  };
  return { d1, sent, ask, visit, google, env: fullEnv };
}

const good = (extra = {}) => ({
  start: iso(boise(2027, 1, 7, 10)), length: 30, platform: "zoom", name: "Ama Mensah", email: "Ama@Example.com",
  topic: "Data science roles", guests: "", comments: "", lang: "en", token: "x", ...extra,
});
const linkFrom = (text, kind) => new URL(text.match(new RegExp(`https://example\\.com/api/booking/${kind}\\?[^\\s]+`))[0]);

test("a request for an open time is saved as pending and Titus gets an approval link", async () => {
  const s = setup();
  const res = await s.ask(good());
  assert.equal(res.status, 201);
  const row = s.d1.sql.prepare("SELECT * FROM bookings").get();
  assert.equal(row.status, "pending");
  assert.equal(row.email, "ama@example.com");
  assert.equal(row.platform, "zoom");
  assert.equal(s.sent.length, 1);
  assert.equal(s.sent[0].to, "owner@example.com");
  const link = linkFrom(s.sent[0].text, "decide");
  assert.match(link.searchParams.get("t"), /^[0-9a-f]{64}$/);
  // Only the token's hash is stored.
  assert.notEqual(row.decide_hash, link.searchParams.get("t"));
});

test("times that aren't open are refused", async () => {
  const busy = [{ start: iso(boise(2027, 1, 7, 10)), end: iso(boise(2027, 1, 7, 11)) }];
  const s = setup({ google: fakeGoogle({ busy }) });
  assert.equal((await s.ask(good())).status, 409);
  // Inside 48 hours, on a Sunday, and off the quarter hour.
  const s2 = setup();
  assert.equal((await s2.ask(good({ start: iso(boise(2027, 1, 5, 10)) }))).status, 409);
  assert.equal((await s2.ask(good({ start: iso(boise(2027, 1, 10, 10)) }))).status, 409);
  assert.equal((await s2.ask(good({ start: iso(boise(2027, 1, 7, 10, 5)) }))).status, 409);
});

test("the same time can't be booked twice, and one email gets one upcoming booking", async () => {
  const s = setup();
  assert.equal((await s.ask(good())).status, 201);
  const again = await s.ask(good({ email: "kofi@example.com" }));
  assert.equal(again.status, 409);
  assert.equal((await again.json()).error, "taken");
  const mine = await s.ask(good({ start: iso(boise(2027, 1, 8, 10)) }));
  assert.equal(mine.status, 409);
  assert.equal((await mine.json()).error, "already");
});

test("bad input, a failed spam check and missing platforms are refused", async () => {
  const s = setup();
  for (const [field, value] of [["name", ""], ["email", "not-an-email"], ["topic", ""], ["length", 90], ["platform", "skype"], ["start", "soon"]]) {
    assert.equal((await s.ask(good({ [field]: value }))).status, 400, field);
  }
  const noZoom = setup({ env: { ZOOM_LINK: "" } });
  assert.equal((await noZoom.ask(good())).status, 400);
  const bot = setup({ turnstileOk: false });
  assert.equal((await bot.ask(good())).status, 403);
  const trap = setup();
  assert.equal((await trap.ask(good({ trap: true }))).status, 202);
  assert.equal(trap.d1.sql.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name = 'bookings'").get().n, 0);
});

test("the approval page shows the request and changes nothing until Titus clicks", async () => {
  const s = setup();
  await s.ask(good());
  const link = linkFrom(s.sent[0].text, "decide");
  const res = await s.visit(decide, link.pathname + link.search);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Ama Mensah/);
  assert.match(html, /Approve and send the invitation/);
  assert.equal(s.d1.sql.prepare("SELECT status FROM bookings").get().status, "pending");
  const wrong = await s.visit(decide, `/api/booking/decide?id=1&t=${"0".repeat(64)}`);
  assert.equal(wrong.status, 404);
});

test("approving adds the meeting to Google with the visitor as a guest and the Zoom link", async () => {
  const s = setup();
  await s.ask(good({ comments: "Bring the slides", guests: "Kofi" }));
  const link = linkFrom(s.sent[0].text, "decide");
  const res = await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "approve" });
  assert.equal(res.status, 200);
  const insert = s.google.calls.find((c) => c.url.includes("/events") && c.init.method === "POST");
  assert.match(insert.url, /sendUpdates=all/);
  const body = JSON.parse(insert.init.body);
  assert.deepEqual(body.attendees, [{ email: "ama@example.com" }]);
  assert.equal(body.location, "https://zoom.example/j/1");
  assert.equal(body.conferenceData, undefined);
  assert.match(body.description, /Join on Zoom: https:\/\/zoom\.example\/j\/1/);
  assert.match(body.description, /Others joining: Kofi/);
  assert.match(body.description, /To cancel, open https:\/\/example\.com\/api\/booking\/cancel\?id=1&t=[0-9a-f]{64}/);
  const row = s.d1.sql.prepare("SELECT status, event_id FROM bookings").get();
  assert.deepEqual({ ...row }, { status: "approved", event_id: "ev1" });
  // A second click changes nothing.
  await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "approve" });
  assert.equal(s.google.calls.filter((c) => c.url.includes("/events") && c.init.method === "POST").length, 1);
});

test("a Google Meet booking asks Google for a new Meet link, in the visitor's language", async () => {
  const s = setup();
  await s.ask(good({ platform: "meet", lang: "fr" }));
  const link = linkFrom(s.sent[0].text, "decide");
  await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "approve" });
  const body = JSON.parse(s.google.calls.find((c) => c.url.includes("/events") && c.init.method === "POST").init.body);
  assert.equal(body.conferenceData.createRequest.conferenceSolutionKey.type, "hangoutsMeet");
  assert.match(body.summary, /^Réunion avec Titus Nyarko Nde/);
  assert.match(body.description, /Pour annuler/);
});

test("declining frees the time", async () => {
  const s = setup();
  await s.ask(good());
  const link = linkFrom(s.sent[0].text, "decide");
  await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "decline" });
  assert.equal(s.d1.sql.prepare("SELECT status FROM bookings").get().status, "declined");
  assert.equal((await s.ask(good({ email: "kofi@example.com" }))).status, 201);
});

test("the visitor's cancel link removes the meeting from Google and tells Titus", async () => {
  const s = setup();
  await s.ask(good({ lang: "es" }));
  const link = linkFrom(s.sent[0].text, "decide");
  await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "approve" });
  const body = JSON.parse(s.google.calls.find((c) => c.url.includes("/events") && c.init.method === "POST").init.body);
  const cancelUrl = new URL(body.description.match(/https:\/\/example\.com\/api\/booking\/cancel\?\S+/)[0]);
  const pageRes = await s.visit(cancel, cancelUrl.pathname + cancelUrl.search);
  assert.match(await pageRes.text(), /Cancelar la reunión/);
  const done = await s.visit(cancel, "/api/booking/cancel", { id: cancelUrl.searchParams.get("id"), t: cancelUrl.searchParams.get("t") });
  assert.match(await done.text(), /La reunión está cancelada/);
  assert.ok(s.google.calls.some((c) => c.init.method === "DELETE" && c.url.includes("/events/ev1?sendUpdates=all")));
  assert.equal(s.d1.sql.prepare("SELECT status FROM bookings").get().status, "cancelled");
  assert.match(s.sent.at(-1).subject, /cancelled/);
  // The approval link no longer approves anything.
  const decideAgain = await s.visit(decide, link.pathname + link.search);
  assert.match(await decideAgain.text(), /already cancelled/);
});

test("pages for links never show the visitor's email to anyone without the token", async () => {
  const s = setup();
  await s.ask(good());
  const res = await s.visit(cancel, `/api/booking/cancel?id=1&t=${"a".repeat(64)}`);
  assert.equal(res.status, 404);
  assert.doesNotMatch(await res.text(), /ama@example\.com/);
});
