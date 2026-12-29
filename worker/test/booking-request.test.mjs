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

// A stand-in for Google Calendar. It keeps the events it was given, refuses a second event with the same id
// as Google does, and can be told to fail the next insert after saving it, or to fail deletes.
function fakeGoogle({ busy = [] } = {}) {
  const calls = [];
  const events = new Map();
  const g = { calls, events, loseNextInsertReply: false, deleteStatus: 204, gmailStatus: 200, mails: [] };
  g.fetcher = async (url, init = {}) => {
    calls.push({ url, init });
    if (url.includes("oauth2")) return new Response(JSON.stringify({ access_token: "tok", expires_in: 3600 }));
    if (url.includes("freeBusy")) return new Response(JSON.stringify({ calendars: { primary: { busy } } }));
    if (url.includes("gmail.googleapis.com")) {
      if (g.gmailStatus !== 200) return new Response("{}", { status: g.gmailStatus });
      const raw = JSON.parse(init.body).raw.replace(/-/g, "+").replace(/_/g, "/");
      const text = new TextDecoder().decode(Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)));
      const [head, body] = text.split("\r\n\r\n");
      const subject = new TextDecoder().decode(Uint8Array.from(atob(head.match(/Subject: =\?UTF-8\?B\?(.+)\?=/)[1]), (c) => c.charCodeAt(0)));
      const plain = new TextDecoder().decode(Uint8Array.from(atob(body.replace(/\r\n/g, "")), (c) => c.charCodeAt(0)));
      g.mails.push({ to: head.match(/To: (.+)/)[1], subject, text: plain });
      return new Response(JSON.stringify({ id: "m1" }));
    }
    const id = decodeURIComponent((url.match(/\/events\/([^?]+)/) || [])[1] || "");
    if (url.includes("/events") && init.method === "POST") {
      const body = JSON.parse(init.body);
      if (events.has(body.id)) return new Response(JSON.stringify({ error: { code: 409 } }), { status: 409 });
      events.set(body.id, body);
      if (g.loseNextInsertReply) { g.loseNextInsertReply = false; return new Response("{}", { status: 503 }); }
      return new Response(JSON.stringify({ id: body.id, hangoutLink: "https://meet.google.com/abc" }));
    }
    if (init.method === "PATCH" && events.has(id)) {
      const ev = { ...events.get(id), ...JSON.parse(init.body) };
      events.set(id, ev);
      return new Response(JSON.stringify(ev));
    }
    if (init.method === "DELETE") {
      if (g.deleteStatus >= 500) return new Response("{}", { status: g.deleteStatus });
      events.delete(id);
      return new Response(null, { status: 204 });
    }
    return new Response("{}", { status: 404 });
  };
  return g;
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
  topic: "Data science roles", guests: [], comments: "", lang: "en", token: "x", ...extra,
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
  await s.ask(good({ comments: "Bring the slides", guests: [{ name: "Kofi Owusu", email: "" }] }));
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
  assert.match(body.description, /Others joining: Kofi Owusu/);
  assert.match(body.description, /To cancel, open https:\/\/example\.com\/api\/booking\/cancel\?id=1&t=[0-9a-f]{64}/);
  const row = s.d1.sql.prepare("SELECT status, event_id FROM bookings").get();
  assert.equal(row.status, "approved");
  // The event id is chosen by the site, in the letters Google accepts, and saved with the booking.
  assert.match(row.event_id, /^[0-9a-f]{40}$/);
  assert.equal(body.id, row.event_id);
  // A second click changes nothing.
  await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "approve" });
  assert.equal(s.google.calls.filter((c) => c.url.includes("/events") && c.init.method === "POST").length, 1);
});

test("guests with an email get the invitation too, and Titus sees every guest's details", async () => {
  const s = setup();
  const res = await s.ask(good({ guests: [
    { name: "Kofi Owusu", email: "Kofi@Example.com" },
    { name: "Efua Boateng", email: "" },
    { name: "Ama again", email: "ama@example.com" },
  ] }));
  assert.equal(res.status, 201);
  // Titus's email lists the addresses, so he knows who would be invited.
  assert.match(s.sent[0].text, /Others joining: Kofi Owusu \(kofi@example\.com\), Efua Boateng, Ama again/);
  const link = linkFrom(s.sent[0].text, "decide");
  const page = await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "approve" });
  assert.match(await page.text(), /ama@example\.com, kofi@example\.com/);
  const body = JSON.parse(s.google.calls.find((c) => c.url.includes("/events") && c.init.method === "POST").init.body);
  // The visitor's own address isn't added twice, and a guest without an email isn't invited.
  assert.deepEqual(body.attendees, [{ email: "ama@example.com" }, { email: "kofi@example.com" }]);
  assert.equal(body.guestsCanSeeOtherGuests, false);
  // The invitation names the guests without their addresses.
  assert.match(body.description, /Others joining: Kofi Owusu, Efua Boateng, Ama again/);
  assert.doesNotMatch(body.description, /kofi@example\.com/);
  // Guests can only answer No. The cancel link goes to the visitor alone, from Titus's Gmail.
  assert.doesNotMatch(body.description, /cancel/i);
  assert.match(body.description, /Answer No to this invitation/);
  assert.equal(s.google.mails.length, 1);
  assert.equal(s.google.mails[0].to, good().email.toLowerCase());
  assert.match(s.google.mails[0].text, /Only you get this link/);
  const cancelLink = s.google.mails[0].text.match(/https:\/\/\S+\/api\/booking\/cancel\S+/)[0];
  const cl = new URL(cancelLink);
  const confirm = await s.visit(cancel, cl.pathname + cl.search);
  assert.equal(confirm.status, 200);
  assert.match(await confirm.text(), /Cancel the meeting/);
});

test("with guests, a cancel-link email that Gmail can't send shows Titus the link to send himself", async () => {
  const s = setup();
  s.google.gmailStatus = 403;
  await s.ask(good({ guests: [{ name: "Kofi Owusu", email: "kofi@example.com" }] }));
  const link = linkFrom(s.sent[0].text, "decide");
  const page = await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "approve" });
  const text = await page.text();
  assert.match(text, /Approved/);
  assert.match(text, /send it to them yourself/);
  assert.match(text, /\/api\/booking\/cancel\?id=/);
});

test("guest lists that are too long or have a bad email are refused", async () => {
  const s = setup();
  const six = Array.from({ length: 6 }, (_, i) => ({ name: `Guest ${i}`, email: "" }));
  assert.equal((await s.ask(good({ guests: six }))).status, 400);
  assert.equal((await s.ask(good({ guests: [{ name: "Kofi", email: "not-an-email" }] }))).status, 400);
  assert.equal((await s.ask(good({ guests: [{ name: "", email: "kofi@example.com" }] }))).status, 400);
  assert.equal((await s.ask(good({ guests: "Kofi" }))).status, 400);
  // Nothing was saved, so Titus got no approval email.
  assert.equal(s.sent.length, 0);
});

test("a booking saved before guests had emails still shows its plain guest text", async () => {
  const { savedGuests } = await import("../booking/request.js");
  assert.deepEqual(savedGuests("Kofi and Efua"), [{ name: "Kofi and Efua", email: "" }]);
  assert.deepEqual(savedGuests(null), []);
  assert.deepEqual(savedGuests('[{"name":"Kofi","email":"k@example.com"}]'), [{ name: "Kofi", email: "k@example.com" }]);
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

test("declining frees the time and emails the visitor the reason from Titus's Gmail, in their language", async () => {
  const s = setup();
  await s.ask(good({ lang: "es" }));
  const link = linkFrom(s.sent[0].text, "decide");
  const form = { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "decline" };
  assert.match(await (await s.visit(decide, link.pathname + link.search)).text(), /name="reason" required/);
  // A reason is required.
  assert.equal((await s.visit(decide, "/api/booking/decide", form)).status, 400);
  assert.equal(s.d1.sql.prepare("SELECT status FROM bookings").get().status, "pending");
  const res = await s.visit(decide, "/api/booking/decide", { ...form, reason: "I'm travelling that week." });
  assert.match(await res.text(), /has your reason by email/);
  const row = s.d1.sql.prepare("SELECT status, decline_reason FROM bookings").get();
  assert.deepEqual({ ...row }, { status: "declined", decline_reason: "I'm travelling that week." });
  assert.equal(s.google.mails.length, 1);
  const mail = s.google.mails[0];
  assert.equal(mail.to, "ama@example.com");
  assert.match(mail.subject, /^Tu solicitud de reunión para el jueves/);
  assert.match(mail.text, /El motivo: I'm travelling that week\./);
  assert.match(mail.text, /https:\/\/example\.com\/es\/book\//);
  assert.equal((await s.ask(good({ email: "kofi@example.com" }))).status, 201);
});

test("a decline still goes through when Gmail can't send, and Titus sees the reason to send himself", async () => {
  const s = setup();
  s.google.gmailStatus = 403;
  await s.ask(good());
  const link = linkFrom(s.sent[0].text, "decide");
  const res = await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "decline", reason: "Fully booked" });
  const html = await res.text();
  assert.match(html, /didn't go out/);
  assert.match(html, /sign in again/);
  assert.match(html, /Fully booked/);
  assert.equal(s.d1.sql.prepare("SELECT status FROM bookings").get().status, "declined");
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
  assert.ok(s.google.calls.some((c) => c.init.method === "DELETE" && c.url.includes(`/events/${body.id}?sendUpdates=all`)));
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

test("a request is taken back when Titus's approval email can't be sent", async () => {
  const s = setup({ env: { NOTIFY_EMAIL: { send: async () => { throw new Error("down"); } } } });
  const res = await s.ask(good());
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, "failed");
  assert.equal(s.d1.sql.prepare("SELECT COUNT(*) AS n FROM bookings").get().n, 0);
  // Without the email set up at all, booking is paused.
  const s2 = setup({ env: { NOTIFY_TO: "" } });
  assert.equal((await (await s2.ask(good())).json()).error, "paused");
});

test("approving again after Google lost its reply updates the same event and makes no second one", async () => {
  const s = setup();
  await s.ask(good());
  const link = linkFrom(s.sent[0].text, "decide");
  const form = { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "approve" };
  s.google.loseNextInsertReply = true;
  const first = await s.visit(decide, "/api/booking/decide", form);
  assert.equal(first.status, 502);
  assert.equal(s.d1.sql.prepare("SELECT status FROM bookings").get().status, "pending");
  const second = await s.visit(decide, "/api/booking/decide", form);
  assert.equal(second.status, 200);
  assert.equal(s.google.events.size, 1);
  const patch = s.google.calls.find((c) => c.init.method === "PATCH");
  assert.match(patch.url, /sendUpdates=none/);
  // The event now carries the cancel link from the approval that worked.
  const [ev] = s.google.events.values();
  const cancelUrl = new URL(ev.description.match(/https:\/\/example\.com\/api\/booking\/cancel\?\S+/)[0]);
  const done = await s.visit(cancel, "/api/booking/cancel", { id: cancelUrl.searchParams.get("id"), t: cancelUrl.searchParams.get("t") });
  assert.equal(done.status, 200);
  assert.equal(s.google.events.size, 0);
});

test("a cancel that Google refuses leaves the meeting booked so the visitor can try again", async () => {
  const s = setup();
  await s.ask(good());
  const link = linkFrom(s.sent[0].text, "decide");
  await s.visit(decide, "/api/booking/decide", { id: link.searchParams.get("id"), t: link.searchParams.get("t"), action: "approve" });
  const [ev] = s.google.events.values();
  const cancelUrl = new URL(ev.description.match(/https:\/\/example\.com\/api\/booking\/cancel\?\S+/)[0]);
  const form = { id: cancelUrl.searchParams.get("id"), t: cancelUrl.searchParams.get("t") };
  const mails = s.sent.length;
  s.google.deleteStatus = 503;
  const failed = await s.visit(cancel, "/api/booking/cancel", form);
  assert.equal(failed.status, 502);
  assert.match(await failed.text(), /still booked/);
  assert.equal(s.d1.sql.prepare("SELECT status FROM bookings").get().status, "approved");
  assert.equal(s.sent.length, mails);
  s.google.deleteStatus = 204;
  const done = await s.visit(cancel, "/api/booking/cancel", form);
  assert.equal(done.status, 200);
  assert.equal(s.d1.sql.prepare("SELECT status FROM bookings").get().status, "cancelled");
});
