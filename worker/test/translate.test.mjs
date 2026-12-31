// Run with: node --test worker/test/
// Checks the admin pages' Translate to English endpoint: the token, the input limits, the spending limit and that
// the cost counts toward the chatbot's monthly spending.
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { forgetChatSchema, RESERVE_USD } from "../chat/index.js";
import { adminTranslate, translateTexts, TEXTS_MAX, TEXT_MAX } from "../translate.js";
import { MODEL } from "../chat/claude.js";

const SITE = "https://example.com";
const TOKEN = "t".repeat(40);
const NOW = Date.parse("2027-01-04T16:00:00Z");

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

function setup(extra = {}) {
  forgetChatSchema();
  const d1 = fakeD1();
  const env = { COMMENTS_DB: d1, COMMENTS_ADMIN_TOKEN: TOKEN, ANTHROPIC_API_KEY: "sk-test", ...extra };
  const helpers = {
    db: async (e) => e.COMMENTS_DB,
    json: (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } }),
    overLimit: async () => false,
    ip: () => "203.0.113.5",
    sameToken: async (a, b) => a === b,
  };
  return { d1, env, helpers };
}

const post = (body, token = TOKEN) => new Request(`${SITE}/api/admin/translate`, {
  method: "POST", body: JSON.stringify(body),
  headers: { "Content-Type": "application/json", Origin: SITE, Authorization: `Bearer ${token}` },
});
const run = (env, helpers, req, deps) => adminTranslate(req, new URL(req.url), env, helpers, { now: NOW, ...deps });

test("a wrong token gets nothing and spends nothing", async () => {
  const { env, helpers } = setup();
  let called = false;
  const res = await run(env, helpers, post({ texts: ["Hola"] }, "x".repeat(40)), { translate: async () => { called = true; } });
  assert.equal(res.status, 401);
  assert.equal(called, false);
});

test("the input must be 1 to 4 non-empty texts of at most 4,000 characters", async () => {
  const { env, helpers } = setup();
  for (const texts of [[], [""], ["a".repeat(TEXT_MAX + 1)], Array(TEXTS_MAX + 1).fill("Hola"), [3]]) {
    const res = await run(env, helpers, post({ texts }), { translate: async () => assert.fail("no call") });
    assert.equal(res.status, 400, JSON.stringify(texts).slice(0, 40));
  }
});

test("a translation comes back and its cost counts toward the month's spending", async () => {
  const { d1, env, helpers } = setup();
  const res = await run(env, helpers, post({ texts: ["Hola, ¿cómo estás?", "Bien"] }), {
    translate: async (e, texts) => {
      assert.deepEqual(texts, ["Hola, ¿cómo estás?", "Bien"]);
      return { translations: [{ from: "Spanish", english: "Hi, how are you?" }, { from: "Spanish", english: "Fine" }], usage: { input_tokens: 1000, output_tokens: 100 } };
    },
  });
  assert.equal(res.status, 200);
  const out = await res.json();
  assert.equal(out.translations[0].english, "Hi, how are you?");
  const spend = d1.sql.prepare("SELECT usd, calls FROM chat_spend").get();
  assert.equal(spend.calls, 1);
  assert.ok(Math.abs(spend.usd - (1000 * 0.1e-6 + 100 * 0.5e-6)) < 1e-9);
});

test("no translation once the monthly limit is used up", async () => {
  const { d1, env, helpers } = setup({ CHAT_MONTHLY_USD: "1" });
  await run(env, helpers, post({ texts: ["x"] }), { translate: async () => ({ translations: [{ from: "English", english: "x" }], usage: {} }) });
  d1.sql.prepare("UPDATE chat_spend SET usd = 1").run();
  const res = await run(env, helpers, post({ texts: ["Bonjour"] }), { translate: async () => assert.fail("no call") });
  assert.equal(res.status, 402);
  assert.equal((await res.json()).error, "limit");
});

test("a failed translation gives the reserve back", async () => {
  const { d1, env, helpers } = setup();
  const res = await run(env, helpers, post({ texts: ["Bonjour"] }), { translate: async () => { throw new Error("boom"); } });
  assert.equal(res.status, 502);
  assert.equal(d1.sql.prepare("SELECT usd FROM chat_spend").get().usd, 0);
  assert.ok(RESERVE_USD > 0);
});

test("translateTexts asks Claude Haiku and reads its structured reply", async () => {
  let sent;
  const fetcher = async (url, init) => {
    sent = JSON.parse(init.body);
    const body = { id: "m", type: "message", role: "assistant", model: MODEL, stop_reason: "end_turn", usage: { input_tokens: 10, output_tokens: 5 },
      content: [{ type: "text", text: JSON.stringify({ translations: [{ from: "French", english: "Hello" }] }) }] };
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  const out = await translateTexts({ ANTHROPIC_API_KEY: "sk-test" }, ["Bonjour"], fetcher);
  assert.equal(sent.model, MODEL);
  assert.match(sent.messages[0].content, /<text n="1">\nBonjour\n<\/text>/);
  assert.deepEqual(out.translations, [{ from: "French", english: "Hello" }]);
});

test("a reply can go into Spanish or French, and other targets are refused", async () => {
  const { env, helpers } = setup();
  let target;
  const res = await run(env, helpers, post({ texts: ["Thank you, Ana."], to: "es" }), {
    translate: async (e, texts, fetcher, to) => { target = to; return { translations: [{ from: "English", english: "Gracias, Ana." }], usage: {} }; },
  });
  assert.equal(res.status, 200);
  assert.equal(target, "es");
  assert.equal((await res.json()).translations[0].english, "Gracias, Ana.");
  for (const to of ["de", "", "toString", 3]) {
    const bad = await run(env, helpers, post({ texts: ["Hi"], to }), { translate: async () => assert.fail("no call") });
    assert.equal(bad.status, 400, String(to));
  }
});

test("translateTexts asks for the target language in the prompt", async () => {
  let sent;
  const fetcher = async (url, init) => {
    sent = JSON.parse(init.body);
    const body = { id: "m", type: "message", role: "assistant", model: MODEL, stop_reason: "end_turn", usage: { input_tokens: 10, output_tokens: 5 },
      content: [{ type: "text", text: JSON.stringify({ translations: [{ from: "English", english: "Merci" }] }) }] };
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  await translateTexts({ ANTHROPIC_API_KEY: "sk-test" }, ["Thanks"], fetcher, "fr");
  assert.match(sent.messages[0].content, /into French/);
  assert.match(JSON.stringify(sent.system), /friendly French/);
});
