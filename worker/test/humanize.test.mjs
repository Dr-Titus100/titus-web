// Tests for the Checker page's Humanize API. Claude is replaced by a fake that streams server-sent events, so
// these tests spend nothing.
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { humanize, forgetHumanizeSchema, readOptions, DAILY_MAX, WORDS_MAX, RESERVE_USD } from "../humanize/index.js";
import { costOf, modeLine, MODEL, PAGE_RULES, forgetSkill } from "../humanize/claude.js";

const SITE = "https://example.com";
const NOW = Date.parse("2027-01-04T16:00:00Z");

function fakeD1() {
  const sql = new DatabaseSync(":memory:");
  const stmt = (q, args = []) => ({
    bind: (...a) => stmt(q, a),
    all: async () => ({ results: sql.prepare(q).all(...args) }),
    first: async () => sql.prepare(q).get(...args) ?? null,
    run: async () => { const r = sql.prepare(q).run(...args); return { meta: { changes: Number(r.changes) } }; },
  });
  return { sql, prepare: (q) => stmt(q), batch: async (list) => { for (const s of list) await s.run(); } };
}

// A stand-in for the streaming Messages API. It records each request and streams `chunks` as text deltas.
function fakeClaude(chunks = ["Plain ", "rewrite."], { status = 200, stop = "end_turn", cut = false } = {}) {
  const calls = [];
  const usage = { input_tokens: 300, output_tokens: 900, cache_creation_input_tokens: 0, cache_read_input_tokens: 20000 };
  const fetcher = async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(init.body), headers: init.headers });
    if (status !== 200) {
      return new Response(JSON.stringify({ type: "error", error: { type: "api_error", message: "down" } }), { status, headers: { "content-type": "application/json" } });
    }
    const ev = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
    let body = ev("message_start", { message: { id: "msg_1", type: "message", role: "assistant", model: MODEL, content: [], stop_reason: null, stop_sequence: null, usage: { ...usage, output_tokens: 1 } } });
    body += ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
    for (const c of chunks) body += ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: c } });
    if (cut) {
      // The connection drops after the text so far, before the final counts.
      const bytes = new TextEncoder().encode(body);
      // Erroring a stream drops what is still queued, so the error comes on the read after the text.
      let sent = false;
      const stream = new ReadableStream({ pull(c) { if (!sent) { sent = true; c.enqueue(bytes); } else c.error(new Error("connection reset")); } });
      return new Response(stream, { headers: { "content-type": "text/event-stream" } });
    }
    body += ev("content_block_stop", { index: 0 });
    body += ev("message_delta", { delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: usage.output_tokens } });
    body += ev("message_stop", {});
    return new Response(body, { headers: { "content-type": "text/event-stream" } });
  };
  return { calls, fetcher, usage };
}

function setup({ key = "sk-test", env: extra = {} } = {}) {
  forgetHumanizeSchema();
  forgetSkill();
  const d1 = fakeD1();
  const env = { COMMENTS_DB: d1, ANTHROPIC_API_KEY: key, ...extra };
  const helpers = {
    db: async (e) => e.COMMENTS_DB,
    json: (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } }),
    overLimit: async () => false,
    ip: (r) => r.headers.get("CF-Connecting-IP") || "unknown",
    turnstile: async (secret, token) => token === "ok",
  };
  const waits = [];
  const ctx = { waitUntil: (p) => waits.push(p) };
  return { d1, env, helpers, ctx, waits };
}

const post = (body, { ip = "203.0.113.5", origin = SITE } = {}) => new Request(SITE + "/api/humanize", {
  method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip, Origin: origin },
});

async function run(s, body, claude = fakeClaude(), opts = {}) {
  const req = post(body, opts);
  const res = await humanize(req, new URL(req.url), s.env, s.ctx, s.helpers, {
    now: () => NOW, fetcher: claude.fetcher, loadSkill: async () => "SKILL TEXT",
  });
  const type = res.headers.get("Content-Type") || "";
  if (type.startsWith("application/x-ndjson")) {
    const text = await res.text();
    await Promise.all(s.waits);
    return { status: res.status, lines: text.trim().split("\n").map((l) => JSON.parse(l)) };
  }
  return { status: res.status, body: await res.json() };
}

const TEXT = "This groundbreaking tool seamlessly empowers teams to unlock their potential.";

test("a default run streams the rewrite and saves it with its cost", async () => {
  const s = setup();
  const claude = fakeClaude();
  const r = await run(s, { text: TEXT, mode: "default", lang: "en" }, claude);
  assert.equal(r.status, 200);
  const text = r.lines.filter((l) => l.t === "text").map((l) => l.v).join("");
  assert.equal(text, "Plain rewrite.");
  const done = r.lines.at(-1);
  assert.equal(done.t, "done");
  assert.equal(done.stop, "end_turn");

  const call = claude.calls[0].body;
  assert.equal(call.model, "claude-opus-5-6");
  assert.equal(call.output_config.effort, "medium");
  assert.equal(call.thinking, undefined);
  assert.equal(call.fallbacks, "default");
  assert.equal(call.system[0].text, "SKILL TEXT");
  assert.equal(call.system[1].text, PAGE_RULES);
  assert.deepEqual(call.system[1].cache_control, { type: "ephemeral" });
  assert.match(call.messages[0].content, /^Do the default light edit\.\n\n<text>\n/);
  assert.ok(call.messages[0].content.includes(TEXT));
  assert.match(String(claude.calls[0].headers["anthropic-beta"] || claude.calls[0].headers.get?.("anthropic-beta") || ""), /server-side-fallback-2026-07-01/);

  const row = s.d1.sql.prepare("SELECT * FROM humanize_log").get();
  assert.equal(row.mode, "default");
  assert.equal(row.output, "Plain rewrite.");
  assert.equal(row.error, null);
  assert.ok(Math.abs(row.cost_usd - costOf(claude.usage)) < 1e-9);
  const spend = s.d1.sql.prepare("SELECT usd, calls FROM humanize_spend").get();
  assert.ok(Math.abs(spend.usd - costOf(claude.usage)) < 1e-9, "the reserve is swapped for the real cost");
  assert.equal(spend.calls, 1);
});

test("each mode sends its own instruction", () => {
  assert.equal(modeLine("default", { full: true }), "Do a full rewrite. The visitor asked for one.");
  assert.equal(modeLine("review"), "Use Review mode.");
  assert.equal(modeLine("feedback"), "Use Feedback mode.");
  assert.equal(modeLine("short"), "Use Short and simple mode.");
  assert.equal(modeLine("boost"), "Use Rare-word boost mode.");
  assert.equal(modeLine("paraphrase"), "Use Paraphrase mode.");
  assert.equal(modeLine("target", { length: 150, unit: "words", exact: false }), "Use Target length mode. Make it at most 150 words, with a light edit.");
  assert.equal(modeLine("target", { length: 2, unit: "pages", exact: true }), "Use Target length mode. Make it exactly 2 pages, with a light edit.");
});

test("options are checked for each mode", () => {
  assert.deepEqual(readOptions("default", { full: true, extra: 1 }), { full: true });
  assert.deepEqual(readOptions("review", { full: true }), {});
  assert.deepEqual(readOptions("target", { length: 100, unit: "words" }), { length: 100, unit: "words", exact: false });
  assert.equal(readOptions("target", { length: 0, unit: "words" }), null);
  assert.equal(readOptions("target", { length: 5.5, unit: "words" }), null);
  assert.equal(readOptions("target", { length: 100, unit: "lines" }), null);
  assert.equal(readOptions("target", { length: 9, unit: "pages" }), null);
});

test("bad requests are refused before Claude is called", async () => {
  const s = setup();
  const claude = fakeClaude();
  assert.equal((await run(s, { text: TEXT, mode: "rarity" }, claude)).body.error, "local");
  assert.equal((await run(s, { text: TEXT, mode: "poem" }, claude)).body.error, "mode");
  assert.equal((await run(s, { text: TEXT, mode: "target", options: { unit: "words" } }, claude)).body.error, "options");
  assert.equal((await run(s, { text: "   ", mode: "review" }, claude)).body.error, "text");
  const long = Array.from({ length: WORDS_MAX + 1 }, () => "word").join(" ");
  const tooLong = await run(s, { text: long, mode: "review" }, claude);
  assert.equal(tooLong.status, 413);
  assert.equal(tooLong.body.max, WORDS_MAX);
  const other = await run(s, { text: TEXT, mode: "review" }, claude, { origin: "https://evil.example" });
  assert.equal(other.status, 403);
  assert.equal(claude.calls.length, 0);
});

test("1,000 words is allowed", async () => {
  const s = setup();
  const text = Array.from({ length: WORDS_MAX }, () => "word").join(" ");
  const r = await run(s, { text, mode: "review" });
  assert.equal(r.status, 200);
});

test("without a key or a database the service says it is unavailable", async () => {
  const noKey = setup({ key: "" });
  assert.equal((await run(noKey, { text: TEXT, mode: "review" })).status, 503);
  const noDb = setup({ env: { COMMENTS_DB: undefined } });
  assert.equal((await run(noDb, { text: TEXT, mode: "review" })).status, 503);
});

test("Turnstile is checked when its secret is set", async () => {
  const s = setup({ env: { TURNSTILE_SECRET: "secret" } });
  const claude = fakeClaude();
  const bad = await run(s, { text: TEXT, mode: "review", token: "nope" }, claude);
  assert.equal(bad.status, 403);
  assert.equal(bad.body.error, "turnstile");
  assert.equal(claude.calls.length, 0);
  assert.equal((await run(s, { text: TEXT, mode: "review", token: "ok" }, claude)).status, 200);
});

test(`a visitor gets ${DAILY_MAX} runs a day, and another visitor has their own count`, async () => {
  const s = setup();
  for (let i = 0; i < DAILY_MAX; i++) assert.equal((await run(s, { text: TEXT, mode: "review" })).status, 200);
  const sixth = await run(s, { text: TEXT, mode: "review" });
  assert.equal(sixth.status, 429);
  assert.equal(sixth.body.error, "daily");
  assert.equal((await run(s, { text: TEXT, mode: "review" }, fakeClaude(), { ip: "198.51.100.7" })).status, 200);
  const rows = s.d1.sql.prepare("SELECT visitor FROM humanize_rate").all();
  assert.ok(rows.every((r) => !r.visitor.includes("203.0.113.5")), "no IP address is stored");
});

test("a failed run does not use up one of the visitor's runs", async () => {
  const s = setup();
  const r = await run(s, { text: TEXT, mode: "review" }, fakeClaude([], { status: 500 }));
  assert.equal(r.lines.at(-1).t, "error");
  assert.equal(r.lines.at(-1).error, "claude");
  assert.equal(s.d1.sql.prepare("SELECT count FROM humanize_rate").get().count, 0);
  const spend = s.d1.sql.prepare("SELECT usd FROM humanize_spend").get();
  assert.ok(spend.usd < 1e-9, "the reserve is given back");
  assert.equal(s.d1.sql.prepare("SELECT error FROM humanize_log").get().error, "claude");
});

test("a refusal is reported and logged", async () => {
  const s = setup();
  const r = await run(s, { text: TEXT, mode: "review" }, fakeClaude([], { stop: "refusal" }));
  assert.deepEqual(r.lines.at(-1), { t: "error", error: "refused" });
  assert.equal(s.d1.sql.prepare("SELECT error FROM humanize_log").get().error, "refused");
});

test("the monthly limit stops runs once it would be passed", async () => {
  const s = setup({ env: { CLAUDE_MONTHLY_USD: String(RESERVE_USD * 1.5) } });
  assert.equal((await run(s, { text: TEXT, mode: "review" })).status, 200);
  // The first run settled at its real cost (well under the reserve), so a second fits once and then the
  // limit is reached.
  s.d1.sql.prepare("UPDATE humanize_spend SET usd = ?").run(RESERVE_USD);
  const over = await run(s, { text: TEXT, mode: "review" }, fakeClaude(), { ip: "198.51.100.9" });
  assert.equal(over.status, 429);
  assert.equal(over.body.error, "budget");
  const rate = s.d1.sql.prepare("SELECT count FROM humanize_rate WHERE count > 0").all();
  assert.equal(rate.length, 1, "the refused visitor's run is given back");
});

test("emails and phone numbers are blanked in the log but sent to Claude as written", async () => {
  const s = setup();
  const claude = fakeClaude(["Write to jane@example.org or call 208-555-0199."]);
  const text = "Email jane@example.org or call 208-555-0199 today.";
  await run(s, { text, mode: "default" }, claude);
  assert.ok(claude.calls[0].body.messages[0].content.includes("jane@example.org"));
  const row = s.d1.sql.prepare("SELECT input, output FROM humanize_log").get();
  assert.ok(!row.input.includes("jane@example.org") && !row.input.includes("555-0199"));
  assert.ok(!row.output.includes("jane@example.org") && !row.output.includes("555-0199"));
});

test("the reserve covers the most one run can cost", () => {
  const worst = costOf({ input_tokens: 2000, output_tokens: 8000, cache_creation_input_tokens: 22000, cache_read_input_tokens: 0 });
  assert.ok(worst < RESERVE_USD, `worst case $${worst.toFixed(3)} is under the reserve`);
});

test("a refused request takes itself back off the day's count", async () => {
  const s = setup();
  for (let i = 0; i < DAILY_MAX; i++) await run(s, { text: TEXT, mode: "review" });
  for (let i = 0; i < 3; i++) assert.equal((await run(s, { text: TEXT, mode: "review" })).status, 429);
  assert.equal(s.d1.sql.prepare("SELECT count FROM humanize_rate").get().count, DAILY_MAX);
});

test("a stream that breaks partway keeps the reserve as its cost", async () => {
  const s = setup();
  const r = await run(s, { text: TEXT, mode: "default" }, fakeClaude(["Half a "], { cut: true }));
  assert.deepEqual(r.lines.at(-1), { t: "error", error: "claude" });
  const spend = s.d1.sql.prepare("SELECT usd FROM humanize_spend").get();
  assert.ok(Math.abs(spend.usd - RESERVE_USD) < 1e-9, `charged $${spend.usd}`);
  const row = s.d1.sql.prepare("SELECT output, cost_usd FROM humanize_log").get();
  assert.equal(row.output, "Half a ");
  assert.ok(row.cost_usd >= RESERVE_USD - 1e-9);
});

test("the chatbot's spending counts toward the same monthly limit", async () => {
  const s = setup({ env: { CLAUDE_MONTHLY_USD: "10" } });
  assert.equal((await run(s, { text: TEXT, mode: "review" })).status, 200);
  // The chatbot has spent almost all of the shared $10, so a Humanize run's reserve no longer fits.
  s.d1.sql.prepare("INSERT INTO chat_spend (month, usd, calls) VALUES (?, ?, 50)").run(new Date(NOW).toISOString().slice(0, 7), 10 - RESERVE_USD / 2);
  const over = await run(s, { text: TEXT, mode: "review" }, fakeClaude(), { ip: "198.51.100.10" });
  assert.equal(over.status, 429);
  assert.equal(over.body.error, "budget");
});
