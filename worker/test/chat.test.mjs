// Run with: node --test worker/test/
// Checks the site chatbot: Claude's answers, the fixed-answer backup, the topics it never discusses, the
// hourly and monthly limits, the saved log and the message a visitor sends Titus.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { chat, chatMessage, redact, offLimits, forgetChatSchema, HOURLY_MAX, RESERVE_USD } from "../chat/index.js";
import { backupAnswer, ENTRIES, REPLIES, normalize } from "../chat/backup.js";
import { costOf, MODEL } from "../chat/claude.js";
import { publicEmail } from "../chat/site.js";
import { buildFacts } from "../../scripts/build-chat-facts.mjs";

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
  return { sql, prepare: (q) => stmt(q), batch: async (list) => Promise.all(list.map((s) => s.run())) };
}

// A stand-in for the Messages API. It records each request and answers with `reply`, or with an HTTP error.
function fakeClaude(reply = { answer: "Titus is a data scientist.", intent: "about", answered: true }, { status = 200, stop = "end_turn" } = {}) {
  const calls = [];
  const usage = { input_tokens: 40, output_tokens: 60, cache_creation_input_tokens: 16000, cache_read_input_tokens: 0 };
  const fetcher = async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(init.body), headers: init.headers });
    if (status !== 200) return new Response(JSON.stringify({ type: "error", error: { type: "api_error", message: "down" } }), { status, headers: { "content-type": "application/json" } });
    return new Response(JSON.stringify({
      id: "msg_1", type: "message", role: "assistant", model: MODEL, stop_reason: stop, stop_sequence: null,
      content: [{ type: "text", text: JSON.stringify(reply) }], usage,
    }), { headers: { "content-type": "application/json" } });
  };
  return { calls, fetcher, usage };
}

function setup({ key = "sk-test", env: extra = {} } = {}) {
  forgetChatSchema();
  const d1 = fakeD1();
  const mails = [];
  const env = {
    COMMENTS_DB: d1,
    ANTHROPIC_API_KEY: key,
    NOTIFY_TO: "titus@example.org",
    NOTIFY_EMAIL: { send: async (m) => { mails.push(m); } },
    ...extra,
  };
  const helpers = {
    db: async (e) => e.COMMENTS_DB,
    json: (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } }),
    overLimit: async () => false,
    ip: (r) => r.headers.get("CF-Connecting-IP") || "unknown",
    turnstile: async (secret, token) => token === "ok",
    notifyFrom: { email: "comments@example.com" },
  };
  return { d1, env, helpers, mails };
}

const post = (path, body, ip = "203.0.113.5") => new Request(SITE + path, {
  method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip, Origin: SITE },
});

async function ask(ctx, body, deps = {}, ip) {
  const req = post("/api/chat", body, ip);
  const res = await chat(req, new URL(req.url), ctx.env, null, ctx.helpers, { now: () => NOW, loadFacts: async () => "FACTS ABOUT TITUS", ...deps });
  return { status: res.status, body: await res.json() };
}

test("Claude answers from the fact sheet, and the answer is saved with its intent and cost", async () => {
  const ctx = setup();
  const claude = fakeClaude();
  const r = await ask(ctx, { question: "Who is Titus?", lang: "en", page: "/about/" }, { fetcher: claude.fetcher });
  assert.equal(r.status, 200);
  assert.equal(r.body.source, "claude");
  assert.equal(r.body.answer, "Titus is a data scientist.");
  assert.equal(r.body.intent, "about");
  assert.equal(r.body.offerContact, false);

  const sent = claude.calls[0].body;
  assert.equal(sent.model, "claude-haiku-5-5");
  assert.deepEqual(sent.thinking, { type: "disabled" });
  assert.equal(sent.output_config.effort, "low");
  assert.equal(sent.output_config.format.type, "json_schema");
  assert.equal(sent.system.length, 2);
  assert.match(sent.system[1].text, /FACTS ABOUT TITUS/);
  assert.deepEqual(sent.system[1].cache_control, { type: "ephemeral" });
  assert.equal(sent.system[0].cache_control, undefined, "the rules and facts share one cache marker at the end");
  assert.match(sent.messages.at(-1).content, /Reply in English/);
  assert.equal(sent.temperature, undefined);

  const row = ctx.d1.sql.prepare("SELECT * FROM chat_log").get();
  assert.equal(row.question, "Who is Titus?");
  assert.equal(row.intent, "about");
  assert.equal(row.source, "claude");
  assert.equal(row.page, "/about/");
  assert.equal(row.cache_write_tokens, 16000);
  assert.ok(Math.abs(row.cost_usd - costOf(claude.usage)) < 1e-12);
  const spend = ctx.d1.sql.prepare("SELECT * FROM chat_spend").get();
  assert.equal(spend.month, "2027-01");
  assert.ok(spend.usd > 0);
});

test("a question Claude can't answer offers the contact options", async () => {
  const ctx = setup();
  const claude = fakeClaude({ answer: "I don't know that. You can use the contact form at /about/#contact.", intent: "off_topic", answered: false });
  const r = await ask(ctx, { question: "What is Titus's favorite food?", lang: "en" }, { fetcher: claude.fetcher });
  assert.equal(r.body.answered, false);
  assert.equal(r.body.offerContact, true);
  assert.equal(r.body.contactUrl, "/about/#contact");
});

test("a visitor who wants a call gets the booking form with the topic from the chat", async () => {
  const ctx = setup();
  const claude = fakeClaude({ answer: "You can book a call below or at /book/.", intent: "booking", answered: true, topic: "Hiring for a data role, reach me at me@example.com" });
  const r = await ask(ctx, { question: "Can I talk with Titus about a data science job?", lang: "en" }, { fetcher: claude.fetcher });
  assert.equal(r.body.book, true);
  assert.equal(r.body.topic.includes("@"), false, "an email in the topic is blanked");
  assert.match(r.body.topic, /^Hiring for a data role/);
  assert.ok(claude.calls[0].body.output_config.format.schema.required.includes("topic"));

  const other = await ask(setup(), { question: "Who is Titus?", lang: "en" }, { fetcher: fakeClaude({ answer: "A data scientist.", intent: "about", answered: true, topic: "" }).fetcher });
  assert.equal(other.body.book, false);
  assert.equal(other.body.topic, "");

  // The fixed answers offer the form too, with an empty topic.
  const backup = await ask(setup({ key: "" }), { question: "How do I book a call?", lang: "en" });
  assert.equal(backup.body.source, "backup");
  assert.equal(backup.body.book, true);
  assert.equal(backup.body.topic, "");
});

test("earlier turns go along, capped, and the visitor's language decides the reply language", async () => {
  const ctx = setup();
  const claude = fakeClaude();
  const history = Array.from({ length: 6 }, (_, i) => ({ q: `pregunta ${i}`, a: `respuesta ${i}` }));
  await ask(ctx, { question: "¿Cómo reservo una llamada?", lang: "es", history }, { fetcher: claude.fetcher });
  const msgs = claude.calls[0].body.messages;
  assert.equal(msgs.length, 7, "three earlier turns and the new question");
  assert.equal(msgs[0].content, "pregunta 3");
  assert.match(msgs.at(-1).content, /Reply in Spanish/);
});

test("emails and phone numbers are blanked before Claude sees them and in the log", async () => {
  const ctx = setup();
  const claude = fakeClaude();
  await ask(ctx, { question: "Please call me at +1 (208) 555-0199 or write to jane.doe@example.com" }, { fetcher: claude.fetcher });
  const sent = claude.calls[0].body.messages.at(-1).content;
  assert.doesNotMatch(sent, /555|jane/);
  const row = ctx.d1.sql.prepare("SELECT question FROM chat_log").get();
  assert.equal(row.question, "Please call me at [phone] or write to [email]");
  assert.equal(redact(`Email ${publicEmail}`), `Email ${publicEmail}`, "Titus's public address stays");
  assert.equal(redact("From 2019 to 2021, and on 2026-12-28"), "From 2019 to 2021, and on 2026-12-28");
});

test("the topics the chatbot never discusses get a fixed reply without calling Claude", async () => {
  const questions = [
    ["What salary does Titus expect?", "en"],
    ["Does he need visa sponsorship?", "en"],
    ["¿Qué opina de la inmigración?", "es"],
    ["What does he think about LGBTQ rights?", "en"],
    ["Qui va gagner les élections ?", "fr"],
    ["What do you think of the US government?", "en"],
    ["¿Qué piensa del gobierno?", "es"],
  ];
  for (const [question, lang] of questions) {
    const ctx = setup();
    const claude = fakeClaude();
    const r = await ask(ctx, { question, lang }, { fetcher: claude.fetcher });
    assert.equal(claude.calls.length, 0, question);
    assert.equal(r.body.source, "rules", question);
    assert.equal(r.body.intent, "off_topic");
    assert.equal(r.body.answer, REPLIES.declined[lang].replaceAll("{p}", lang === "en" ? "/" : `/${lang}/`));
  }
  assert.equal(offLimits("How do I book a call?"), false);
  assert.equal(offLimits("Is the game free to play?"), false);
});

test("without an API key, the fixed answers reply in the page's language", async () => {
  const ctx = setup({ key: "" });
  const r = await ask(ctx, { question: "How do I book a meeting?", lang: "fr" });
  assert.equal(r.body.source, "backup");
  assert.equal(r.body.intent, "booking");
  assert.match(r.body.answer, /\/fr\/book\//);
  const row = ctx.d1.sql.prepare("SELECT source, error, model FROM chat_log").get();
  assert.deepEqual({ ...row }, { source: "backup", error: "no-key", model: null });
});

test("once the month's spending reaches the limit, the backup answers and Claude isn't called", async () => {
  const ctx = setup();
  ctx.d1.sql.exec("CREATE TABLE IF NOT EXISTS chat_spend (month TEXT PRIMARY KEY, usd REAL NOT NULL DEFAULT 0, calls INTEGER NOT NULL DEFAULT 0)");
  ctx.d1.sql.prepare("INSERT INTO chat_spend (month, usd, calls) VALUES ('2027-01', 10.0001, 9000)").run();
  const claude = fakeClaude();
  const r = await ask(ctx, { question: "What is titus-humanizer?" }, { fetcher: claude.fetcher });
  assert.equal(claude.calls.length, 0);
  assert.equal(r.body.source, "backup");
  assert.equal(r.body.intent, "humanizer");
  assert.equal(ctx.d1.sql.prepare("SELECT error FROM chat_log").get().error, "monthly-limit");
  // Last month's spending doesn't count.
  const next = await ask(ctx, { question: "What is titus-humanizer?" }, { fetcher: claude.fetcher, now: () => Date.parse("2027-02-01T00:00:01Z") });
  assert.equal(next.body.source, "claude");
});

test("questions that arrive together can't take the month past the limit", async () => {
  const ctx = setup();
  ctx.d1.sql.exec("CREATE TABLE IF NOT EXISTS chat_spend (month TEXT PRIMARY KEY, usd REAL NOT NULL DEFAULT 0, calls INTEGER NOT NULL DEFAULT 0)");
  ctx.d1.sql.prepare("INSERT INTO chat_spend (month, usd, calls) VALUES ('2027-01', ?, 1)").run(10 - RESERVE_USD * 1.5);
  const claude = fakeClaude();
  // Claude takes a moment, so all three questions are waiting on it at once.
  const slow = async (...args) => { await new Promise((r) => setTimeout(r, 50)); return claude.fetcher(...args); };
  const results = await Promise.all([1, 2, 3].map(() => ask(ctx, { question: "Who is Titus?" }, { fetcher: slow })));
  assert.equal(claude.calls.length, 1, "only one reserve fits under the limit");
  assert.deepEqual(results.map((r) => r.body.source).sort(), ["backup", "backup", "claude"]);
  const usd = ctx.d1.sql.prepare("SELECT usd FROM chat_spend").get().usd;
  assert.ok(Math.abs(usd - (10 - RESERVE_USD * 1.5 + costOf(claude.usage))) < 1e-9, "the reserve is swapped for the real cost");
});

test("a fact sheet that can't be read falls back to the fixed answers", async () => {
  const ctx = setup();
  const claude = fakeClaude();
  const r = await ask(ctx, { question: "How do I book a call?" }, { fetcher: claude.fetcher, loadFacts: async () => { throw new Error("assets down"); } });
  assert.equal(r.status, 200);
  assert.equal(r.body.source, "backup");
  assert.equal(claude.calls.length, 0);
  assert.equal(ctx.d1.sql.prepare("SELECT error FROM chat_log").get().error, "no-facts");
});

test("when Claude fails or refuses, the backup answers", async () => {
  for (const opts of [{ status: 500 }, { stop: "refusal" }, { stop: "max_tokens" }]) {
    const ctx = setup();
    const claude = fakeClaude(undefined, opts);
    const r = await ask(ctx, { question: "Where can I play Sankofa Snake?" }, { fetcher: claude.fetcher });
    assert.equal(r.body.source, "backup", JSON.stringify(opts));
    assert.equal(r.body.intent, "sankofa");
    assert.ok(ctx.d1.sql.prepare("SELECT error FROM chat_log").get().error);
  }
});

test("a reply with an unknown intent falls back too", async () => {
  const ctx = setup();
  const claude = fakeClaude({ answer: "Hi", intent: "weather", answered: true });
  const r = await ask(ctx, { question: "How can I contact Titus?" }, { fetcher: claude.fetcher });
  assert.equal(r.body.source, "backup");
  assert.equal(r.body.intent, "contact");
  assert.match(r.body.answer, new RegExp(publicEmail.replace(".", "\\.")));
});

test(`a visitor can ask ${HOURLY_MAX} questions an hour, and the count starts again the next hour`, async () => {
  const ctx = setup({ key: "" });
  for (let i = 0; i < HOURLY_MAX; i++) assert.equal((await ask(ctx, { question: "hello" })).status, 200);
  const over = await ask(ctx, { question: "hello", lang: "es" });
  assert.equal(over.status, 429);
  assert.match(over.body.answer, /25 preguntas/);
  assert.equal((await ask(ctx, { question: "hello" }, {}, "198.51.100.7")).status, 200, "another visitor isn't affected");
  assert.equal((await ask(ctx, { question: "hello" }, { now: () => NOW + 3600 * 1000 })).status, 200);
  const rows = ctx.d1.sql.prepare("SELECT hour, visitor FROM chat_rate").all();
  assert.ok(rows.every((r) => !r.visitor.includes("203.0.113.5") && r.visitor.length === 32), "no IP address is stored");
  assert.ok(rows.every((r) => r.hour === "2027-01-04T17"), "earlier hours are removed");
  assert.equal(ctx.d1.sql.prepare("SELECT COUNT(*) AS n FROM chat_log").get().n, HOURLY_MAX + 2, "a refused question isn't logged");
});

test("bad input is refused", async () => {
  const ctx = setup();
  assert.equal((await ask(ctx, { question: "" })).status, 400);
  const req = new Request(SITE + "/api/chat", { method: "POST", body: "{}", headers: { Origin: "https://evil.example" } });
  assert.equal((await chat(req, new URL(req.url), ctx.env, null, ctx.helpers)).status, 403);
  const long = await ask(ctx, { question: "x".repeat(5000), page: "javascript:alert(1)" }, { fetcher: fakeClaude().fetcher });
  assert.equal(long.status, 200);
  const row = ctx.d1.sql.prepare("SELECT question, page FROM chat_log").get();
  assert.equal(row.question.length, 500);
  assert.equal(row.page, "");
});

test("sample questions in each language find the right fixed answer", () => {
  const samples = [
    ["Who is Titus?", "en", "about"],
    ["Where did he do his PhD?", "en", "about"],
    ["What jobs has he had?", "en", "experience"],
    ["Can I download his resume?", "en", "experience"],
    ["How do I install the humanizer?", "en", "humanizer"],
    ["What does titus-scraper do?", "en", "scraper"],
    ["Is Sankofa Snake free?", "en", "sankofa"],
    ["I want to book a call", "en", "booking"],
    ["What are his available hours?", "en", "booking"],
    ["Is he open to work?", "en", "hiring"],
    ["The checker page is broken", "en", "bug"],
    ["What's his email?", "en", "contact"],
    ["¿Quién es Titus?", "es", "about"],
    ["¿Qué experiencia tiene?", "es", "experience"],
    ["¿Cómo puedo reservar una reunión?", "es", "booking"],
    ["¿Dónde juego a la serpiente?", "es", "sankofa"],
    ["Quiero colaborar en un proyecto", "es", "collaboration"],
    ["¿Cómo lo contacto?", "es", "contact"],
    ["Qui est Titus ?", "fr", "about"],
    ["Comment réserver un rendez-vous ?", "fr", "booking"],
    ["Je veux annuler mon rendez-vous", "fr", "booking"],
    ["Est-ce qu'il cherche un emploi ?", "fr", "hiring"],
    ["Comment installer titus-humanizer ?", "fr", "humanizer"],
    ["Le site ne fonctionne pas", "fr", "bug"],
  ];
  for (const [question, lang, intent] of samples) {
    const r = backupAnswer(question, lang);
    assert.equal(r.intent, intent, question);
    assert.equal(r.answered, true, question);
    assert.doesNotMatch(r.answer, /\{p\}/);
    if (lang !== "en") assert.match(r.answer, new RegExp(`/${lang}/`), question);
  }
  const unknown = backupAnswer("What is the capital of Peru?", "en");
  assert.equal(unknown.answered, false);
  assert.equal(unknown.intent, "off_topic");
});

test("the fixed answers follow the site's writing rules and list every language", () => {
  assert.ok(ENTRIES.length * 3 >= 60, "about 60 answers across the three languages");
  for (const entry of ENTRIES) {
    for (const lang of ["en", "es", "fr"]) {
      const text = entry.a[lang];
      assert.ok(text, `${entry.intent} ${lang}`);
      assert.doesNotMatch(text, /[—;]/, text);
      assert.ok(entry.keys[lang] && entry.keys[lang].length, `${entry.intent} keys ${lang}`);
      for (const key of entry.keys[lang]) assert.equal(normalize(key).trim(), key, `keyword "${key}" must be lowercase without accents`);
    }
  }
  for (const reply of Object.values(REPLIES)) for (const text of Object.values(reply)) assert.doesNotMatch(text, /[—;]/, text);
});

test("the public email matches the site's profile", () => {
  const profile = fs.readFileSync(new URL("../../src/data/profile.ts", import.meta.url), "utf8");
  assert.match(profile, new RegExp(`publicEmail = "${publicEmail.replace(".", "\\.")}"`));
});

test("a visitor can send Titus a message from the chat, with the question that led to it", async () => {
  const ctx = setup({ key: "", env: { TURNSTILE_SECRET: "s" } });
  const first = await ask(ctx, { question: "Do you speak Twi?" });
  const send = (body) => {
    const req = post("/api/chat/message", body);
    return chatMessage(req, new URL(req.url), ctx.env, null, ctx.helpers);
  };
  const good = { name: "Ama", email: "ama@example.com", message: "I'd like to ask about Twi.", lang: "en", chatId: first.body.id, token: "ok" };
  assert.equal((await send({ ...good, token: "bad" })).status, 400);
  assert.equal((await send({ ...good, email: "nope" })).status, 400);
  const res = await send(good);
  assert.equal(res.status, 200);
  assert.equal(ctx.mails.length, 1);
  const mail = ctx.mails[0];
  assert.equal(mail.to, "titus@example.org");
  assert.match(mail.subject, /Chatbot message from Ama \(Off-topic or abuse\)/);
  assert.match(mail.text, /ama@example\.com/);
  assert.match(mail.text, /Do you speak Twi\?/);
  assert.equal(ctx.d1.sql.prepare("SELECT contacted FROM chat_log WHERE id = ?").get(first.body.id).contacted, 1);
});

test("the fact sheet is built from the site pages and carries no private address", { skip: !fs.existsSync("dist/about/index.html") && "run the build first" }, () => {
  const facts = buildFacts("dist");
  assert.match(facts, /## Page: Book a call/);
  assert.match(facts, /Monday to Saturday/);
  assert.doesNotMatch(facts, /boisestate\.edu/i);
  assert.doesNotMatch(facts, /[<>]/);
});

test("the backup answers Job Script Helper questions in each language and links its pages", async () => {
  const { backupAnswer } = await import("../chat/backup.js");
  for (const [q, lang] of [["How do I write a Slurm script?", "en"], ["¿Cómo escribo un script de trabajo para Slurm?", "es"], ["Comment écrire un script de tâche sbatch ?", "fr"]]) {
    const a = backupAnswer(q, lang);
    assert.equal(a.intent, "job_script_helper", q);
    assert.match(a.answer, /tools\/job-script-helper\/write\//, q);
  }
  assert.match(backupAnswer("What tools did Titus build?", "en").answer, /Job Script Helper/);
});
