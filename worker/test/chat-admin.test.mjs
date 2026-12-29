// Run with: node --test worker/test/
// Checks the chatbot's helpful marks and Titus's review page API: the token, the filters, paging, the CSV export
// and deleting rows.
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { chat, chatFeedback, forgetChatSchema } from "../chat/index.js";
import { chatAdmin, cell, filters } from "../chat/admin.js";

const SITE = "https://example.com";
const TOKEN = "t".repeat(40);

function fakeD1() {
  const sql = new DatabaseSync(":memory:");
  const stmt = (q, args = []) => ({
    bind: (...a) => stmt(q, a),
    all: async () => ({ results: sql.prepare(q).all(...args) }),
    first: async () => sql.prepare(q).get(...args) ?? null,
    run: async () => { const r = sql.prepare(q).run(...args); return { meta: { changes: Number(r.changes) } }; },
  });
  return { sql, prepare: (q) => stmt(q), batch: async (list) => Promise.all(list.map((s) => s.run())) };
}

function setup(d1 = fakeD1()) {
  forgetChatSchema();
  const env = { COMMENTS_DB: d1, COMMENTS_ADMIN_TOKEN: TOKEN };
  const helpers = {
    db: async (e) => e.COMMENTS_DB,
    json: (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } }),
    overLimit: async () => false,
    ip: () => "203.0.113.5",
    sameToken: async (a, b) => a === b,
  };
  return { d1, env, helpers };
}

const post = (path, body, headers = {}) => new Request(SITE + path, {
  method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json", Origin: SITE, ...headers },
});

// Asks a question with no API key, so the fixed answers reply.
async function ask(ctx, question, lang = "en") {
  const req = post("/api/chat", { question, lang, page: "/" });
  const res = await chat(req, new URL(req.url), ctx.env, null, ctx.helpers, { now: () => Date.now() });
  return res.json();
}

async function admin(ctx, query = "", { token = TOKEN, method = "GET", body } = {}) {
  const req = new Request(`${SITE}/api/chat/admin${query}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json", Origin: SITE } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return chatAdmin(req, new URL(req.url), ctx.env, ctx.helpers);
}

async function feedback(ctx, body) {
  const req = post("/api/chat/feedback", body);
  const res = await chatFeedback(req, new URL(req.url), ctx.env, null, ctx.helpers);
  return { status: res.status, body: await res.json() };
}

test("a visitor can mark their own answer helpful, change the mark and take it away", async () => {
  const ctx = setup();
  const a = await ask(ctx, "How do I book a call?");
  assert.match(a.feedbackKey, /^[0-9a-f]{32}$/);
  const helpful = () => ctx.d1.sql.prepare("SELECT helpful FROM chat_log WHERE id = ?").get(a.id).helpful;
  assert.equal(helpful(), null);
  assert.equal((await feedback(ctx, { id: a.id, key: a.feedbackKey, helpful: true })).status, 200);
  assert.equal(helpful(), 1);
  await feedback(ctx, { id: a.id, key: a.feedbackKey, helpful: false });
  assert.equal(helpful(), 0);
  await feedback(ctx, { id: a.id, key: a.feedbackKey, helpful: null });
  assert.equal(helpful(), null);
});

test("a mark needs the answer's own key", async () => {
  const ctx = setup();
  const a = await ask(ctx, "How do I book a call?");
  const b = await ask(ctx, "What is titus-humanizer?");
  assert.equal((await feedback(ctx, { id: a.id, key: b.feedbackKey, helpful: false })).status, 404);
  assert.equal((await feedback(ctx, { id: a.id, key: "nope", helpful: false })).status, 400);
  assert.equal((await feedback(ctx, { id: a.id, key: a.feedbackKey, helpful: "yes" })).status, 400);
  assert.equal(ctx.d1.sql.prepare("SELECT helpful FROM chat_log WHERE id = ?").get(a.id).helpful, null);
});

test("a log made before the helpful marks gets their columns", async () => {
  const d1 = fakeD1();
  d1.sql.exec(`CREATE TABLE chat_log (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, lang TEXT NOT NULL,
    page TEXT NOT NULL, question TEXT NOT NULL, answer TEXT NOT NULL, intent TEXT NOT NULL, answered INTEGER NOT NULL,
    source TEXT NOT NULL, model TEXT, input_tokens INTEGER NOT NULL DEFAULT 0, output_tokens INTEGER NOT NULL DEFAULT 0,
    cache_read_tokens INTEGER NOT NULL DEFAULT 0, cache_write_tokens INTEGER NOT NULL DEFAULT 0, cost_usd REAL NOT NULL DEFAULT 0,
    error TEXT, contacted INTEGER NOT NULL DEFAULT 0)`);
  d1.sql.exec("INSERT INTO chat_log (created_at, lang, page, question, answer, intent, answered, source) VALUES ('2026-12-01T00:00:00Z', 'en', '/', 'old', 'old answer', 'about', 1, 'claude')");
  const ctx = setup(d1);
  const a = await ask(ctx, "How do I book a call?");
  assert.ok(a.feedbackKey);
  const names = d1.sql.prepare("PRAGMA table_info(chat_log)").all().map((c) => c.name);
  assert.ok(names.includes("helpful") && names.includes("feedback_key"));
  assert.equal(d1.sql.prepare("SELECT COUNT(*) AS n FROM chat_log").get().n, 2);
});

test("two requests that migrate an old log at once both succeed", async () => {
  const d1 = fakeD1();
  d1.sql.exec(`CREATE TABLE chat_log (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, lang TEXT NOT NULL,
    page TEXT NOT NULL, question TEXT NOT NULL, answer TEXT NOT NULL, intent TEXT NOT NULL, answered INTEGER NOT NULL,
    source TEXT NOT NULL, model TEXT, input_tokens INTEGER NOT NULL DEFAULT 0, output_tokens INTEGER NOT NULL DEFAULT 0,
    cache_read_tokens INTEGER NOT NULL DEFAULT 0, cache_write_tokens INTEGER NOT NULL DEFAULT 0, cost_usd REAL NOT NULL DEFAULT 0,
    error TEXT, contacted INTEGER NOT NULL DEFAULT 0)`);
  const ctx = setup(d1);
  // Both read the old column list before either adds a column, as two Workers can.
  const prepare = d1.prepare;
  let reads = 0;
  let release;
  const gate = new Promise((r) => { release = r; });
  d1.prepare = (q) => {
    const s = prepare(q);
    if (!q.startsWith("PRAGMA")) return s;
    return { ...s, all: async () => { const out = await s.all(); if (++reads === 2) release(); await gate; return out; } };
  };
  const [a, b] = await Promise.all([ask(ctx, "How do I book a call?"), (forgetChatSchema(), ask(ctx, "What is titus-humanizer?"))]);
  assert.ok(a.id && b.id);
});

test("the review page needs the admin token", async () => {
  const ctx = setup();
  assert.equal((await admin(ctx, "", { token: "wrong" })).status, 401);
  assert.equal((await admin(ctx, "", { token: "" })).status, 401);
  ctx.env.COMMENTS_ADMIN_TOKEN = "short";
  assert.equal((await admin(ctx, "", { token: "short" })).status, 503);
});

test("the review page lists, filters and pages through the log", async () => {
  const ctx = setup();
  const booking = await ask(ctx, "How do I book a call?");
  await ask(ctx, "¿Cómo reservo una llamada?", "es");
  await ask(ctx, "What do you think about the election?");
  await feedback(ctx, { id: booking.id, key: booking.feedbackKey, helpful: false });

  let out = await (await admin(ctx)).json();
  assert.equal(out.total, 3);
  assert.equal(out.rows[0].question, "What do you think about the election?");
  assert.equal(out.counts.unhelpful, 1);
  assert.equal(out.spend.limit, 10);
  assert.equal(out.intents.booking, "Booking");
  assert.ok(!("feedback_key" in out.rows[0]), "the key never leaves the Worker");

  out = await (await admin(ctx, "?show=unhelpful")).json();
  assert.deepEqual(out.rows.map((r) => r.id), [booking.id]);
  out = await (await admin(ctx, "?lang=es")).json();
  assert.equal(out.total, 1);
  out = await (await admin(ctx, "?show=unanswered")).json();
  assert.equal(out.rows[0].intent, "off_topic");
  out = await (await admin(ctx, `?q=${encodeURIComponent("RESERVO")}`)).json();
  assert.equal(out.total, 1);
  out = await (await admin(ctx, `?q=${encodeURIComponent("100%")}`)).json();
  assert.equal(out.total, 0, "% is a plain character in a search");

  for (let i = 0; i < 105; i++) {
    ctx.d1.sql.prepare("INSERT INTO chat_log (created_at, lang, page, question, answer, intent, answered, source) VALUES (?, 'en', '/', ?, 'a', 'about', 1, 'claude')")
      .run(new Date().toISOString(), `q${i}`);
  }
  out = await (await admin(ctx)).json();
  assert.equal(out.rows.length, 100);
  assert.ok(out.next);
  const rest = await (await admin(ctx, `?before=${out.next}`)).json();
  assert.equal(rest.rows.length, 8);
  assert.equal(rest.next, null);
});

test("the CSV export holds every matching row and defuses formulas", async () => {
  const ctx = setup();
  await ask(ctx, "=HYPERLINK(\"http://x\") how do I book?");
  await ask(ctx, "What is titus-humanizer, \"really\"?");
  const res = await admin(ctx, "?format=csv");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("Content-Type"), /text\/csv/);
  assert.match(res.headers.get("Content-Disposition"), /attachment; filename="chatbot-\d{4}-\d\d-\d\d\.csv"/);
  const text = await res.text();
  const lines = text.replace(/^\uFEFF/, "").trim().split("\r\n");
  assert.equal(lines[0], "id,time_utc,language,page,question,answer,intent,answered,source,helpful,messaged_titus,cost_usd,error");
  assert.equal(lines.length, 3);
  assert.ok(text.includes('"\'=HYPERLINK(""http://x"") how do I book?"'));
  assert.ok(text.includes('"What is titus-humanizer, ""really""?"'));
  assert.equal(cell("-1"), "'-1");
  assert.equal(cell("plain"), "plain");
  assert.equal(cell(null), "");
});

test("Titus can delete chosen rows", async () => {
  const ctx = setup();
  const a = await ask(ctx, "How do I book a call?");
  const b = await ask(ctx, "What is titus-humanizer?");
  const res = await admin(ctx, "", { method: "POST", body: { action: "delete", ids: [a.id, a.id, 9999, "x"] } });
  assert.deepEqual(await res.json(), { deleted: 1 });
  const left = ctx.d1.sql.prepare("SELECT id FROM chat_log").all().map((r) => r.id);
  assert.deepEqual(left, [b.id]);
  assert.equal((await admin(ctx, "", { method: "POST", body: { action: "delete", ids: [] } })).status, 400);
  assert.equal((await admin(ctx, "", { method: "POST", body: { action: "drop" } })).status, 400);
});

test("the filters bind every typed value", () => {
  const f = filters(new URLSearchParams("show=unanswered&intent=booking&lang=fr&q=a'b"));
  assert.equal(f.sql, "answered = 0 AND intent = ? AND lang = ? AND (question LIKE ? ESCAPE '\\' OR answer LIKE ? ESCAPE '\\')");
  assert.deepEqual(f.args, ["booking", "fr", "%a'b%", "%a'b%"]);
  const g = filters(new URLSearchParams("show=x;DROP&intent=nope&lang=de"));
  assert.equal(g.sql, "1 = 1");
  assert.deepEqual(g.args, []);
});

test("the test questions load, and the checks catch a wrong intent, a missing word and a wrongly declined question", async () => {
  const { loadQuestions, checkRules, checkReply } = await import("../../scripts/chat-test.mjs");
  const list = loadQuestions();
  assert.ok(list.length >= 15);
  for (const q of list) assert.equal(checkRules(q), null, q.question);
  const q = { lang: "en", question: "How do I book?", intent: "booking", answered: true, includes: ["/book/"] };
  assert.deepEqual(checkReply(q, { answer: "Use the /BOOK/ page.", intent: "booking", answered: true }), []);
  assert.equal(checkReply(q, { answer: "Email him.", intent: "contact", answered: false }).length, 3);
  assert.match(checkRules({ lang: "en", question: "What is Titus's salary?" }), /decline it/);
  assert.match(checkRules({ lang: "en", question: "Tell me a joke", declined: true }), /let it through/);
});
