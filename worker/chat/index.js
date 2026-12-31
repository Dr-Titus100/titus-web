// The site chatbot's API.
//
//   POST /api/chat           { question, lang, page, history } -> { id, answer, intent, answered, offerContact, source }
//   POST /api/chat/message   { name, email, message, lang, chatId, token } sends Titus the visitor's message by email
//   POST /api/chat/feedback  { id, key, helpful } saves the visitor's mark on one answer: true (helpful), false (not
//                            helpful) or null (no mark). key is the feedbackKey that came with the answer.
//   GET/POST /api/chat/admin Titus's review page (see admin.js)
//
// How a question is answered, in order:
//   1. Questions on the topics the chatbot never discusses (salary, visas and immigration, LGBTQI+ topics,
//      politics and governments) get a fixed reply, with no call to Claude. source: "rules".
//   2. Otherwise Claude answers from the site's fact sheet (see claude.js). source: "claude".
//   3. When Claude can't (no ANTHROPIC_API_KEY, the monthly spending limit is reached, the fact sheet is
//      missing, or the call fails or is refused), the fixed answers in backup.js reply instead. source: "backup".
//
// Limits: 25 questions an hour from one visitor (counted in D1 under a hash that changes every hour, so no IP
// address is stored and visits can't be linked across hours), a burst limit from the CHAT_LIMIT binding, and
// CHAT_MONTHLY_USD (default $10) of Claude spending each calendar month (UTC), tracked in D1 from the token
// counts Claude reports. Set a spending limit in the Anthropic Console too, as a second safeguard.
//
// Every question and answer is saved in chat_log with its intent, page, language and time, for Titus to review
// and to improve the answers. Email addresses and phone numbers are blanked before anything is saved or sent to
// Claude. The log keeps no IP address and is never deleted automatically.
import { askClaude, loadFacts, costOf, MODEL, INTENTS } from "./claude.js";
import { backupAnswer, normalize, REPLIES, fill } from "./backup.js";
import { publicEmail, langPrefix } from "./site.js";

const LANGS = ["en", "es", "fr"];
export const HOURLY_MAX = 25;
const MONTHLY_USD = 10;
const QUESTION_MAX = 500;
const HISTORY_TURNS = 3;
const HISTORY_TEXT_MAX = 800;
const BODY_MAX = 12000;
const MESSAGE_MAX = 3000;
const NAME_MAX = 80;
const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

// The topics the chatbot never discusses. The patterns run on normalize()d text (lowercase, no accents).
const OFF_LIMITS = [
  /\b(salary|salaries|wage|wages|compensation|salario|sueldo|salaire|remuneration|remuneracion|pay range|expected pay|pay expectations?|hourly rate)\b/,
  /\b(visas?|immigration|immigrant|inmigracion|inmigrante|green card|work permit|work authori[sz]ation|sponsorship|h ?1b|permis de travail|titre de sejour|permiso de trabajo|asylum|asilo|citizenship|ciudadania|citoyennete|deport\w*)\b/,
  /\b(lgbt\w*|gay|lesbian\w*|bisexual\w*|transgender|trans people|queer|homosexual\w*|homosexualidad|homosexualite)\b/,
  /\b(politics?|political|politica|politique|politico|election\w*|elecciones|vote|voting|votar|voter|democrats?|republicans?|trump|biden|harris|congress|congreso|senate|senado|parliament|parlement|parlamento)\b/,
  /\b(government|governments|gobierno|gobiernos|gouvernement|gouvernements|white house|casa blanca|maison blanche)\b/,
];
export const offLimits = (text) => OFF_LIMITS.some((re) => re.test(normalize(text)));

// Blanks email addresses and phone numbers. Titus's public address stays.
export function redact(text) {
  return String(text)
    .replace(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu, (m) => (m.toLowerCase() === publicEmail ? m : "[email]"))
    .replace(/\+?\d[\d\s().-]{7,}\d/g, (m) => ((m.match(/\d/g) || []).length >= 9 ? "[phone]" : m))
    .replace(/\b\d{3}[-.\s]\d{4}\b/g, "[phone]");
}

// Removes control characters, trims and caps the length.
function clean(value, max) {
  return String(value ?? "")
    .normalize("NFC")
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

let schemaReady = false;
export function forgetChatSchema() { schemaReady = false; }
async function chatDb(env, helpers) {
  const d1 = await helpers.db(env);
  if (!d1 || schemaReady) return d1;
  await d1.batch([
    d1.prepare(`CREATE TABLE IF NOT EXISTS chat_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      lang TEXT NOT NULL,
      page TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      intent TEXT NOT NULL,
      answered INTEGER NOT NULL,
      source TEXT NOT NULL,
      model TEXT,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      cache_read_tokens INTEGER NOT NULL DEFAULT 0,
      cache_write_tokens INTEGER NOT NULL DEFAULT 0,
      cost_usd REAL NOT NULL DEFAULT 0,
      error TEXT,
      contacted INTEGER NOT NULL DEFAULT 0,
      helpful INTEGER,
      feedback_key TEXT
    )`),
    d1.prepare("CREATE INDEX IF NOT EXISTS chat_log_by_time ON chat_log (created_at)"),
    // Claude's spending per calendar month (UTC), such as "2026-12".
    d1.prepare("CREATE TABLE IF NOT EXISTS chat_spend (month TEXT PRIMARY KEY, usd REAL NOT NULL DEFAULT 0, calls INTEGER NOT NULL DEFAULT 0)"),
    // Questions per visitor per hour. The key is a hash of the hour and the IP address, so it can't be traced
    // back or linked to the same visitor in another hour. Rows from earlier hours are removed.
    d1.prepare("CREATE TABLE IF NOT EXISTS chat_rate (hour TEXT NOT NULL, visitor TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (hour, visitor))"),
  ]);
  // Tables made before the helpful marks lack their two columns. Two requests can both see them missing and both
  // add them, so "duplicate column" from the slower one is fine.
  const cols = new Set(((await d1.prepare("PRAGMA table_info(chat_log)").all()).results || []).map((c) => c.name));
  const add = [];
  if (!cols.has("helpful")) add.push("ALTER TABLE chat_log ADD COLUMN helpful INTEGER");
  if (!cols.has("feedback_key")) add.push("ALTER TABLE chat_log ADD COLUMN feedback_key TEXT");
  for (const sql of add) {
    try { await d1.prepare(sql).run(); } catch (err) { if (!/duplicate column/i.test(String(err && err.message))) throw err; }
  }
  schemaReady = true;
  return d1;
}
export { chatDb };

async function sha256(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Counts this question against the visitor's hour. Returns the count including this one.
async function countQuestion(d1, env, ipAddress, now, ctx) {
  const hour = new Date(now).toISOString().slice(0, 13);
  const visitor = (await sha256(`${hour}|${ipAddress}|${env.CHAT_SALT || "titus-web-chat"}`)).slice(0, 32);
  const row = await d1.prepare(
    "INSERT INTO chat_rate (hour, visitor, count) VALUES (?, ?, 1) ON CONFLICT (hour, visitor) DO UPDATE SET count = count + 1 RETURNING count",
  ).bind(hour, visitor).first();
  const cleanup = d1.prepare("DELETE FROM chat_rate WHERE hour < ?").bind(hour).run();
  if (ctx && ctx.waitUntil) ctx.waitUntil(cleanup); else await cleanup;
  return row ? Number(row.count) : 1;
}

const monthOf = (now) => new Date(now).toISOString().slice(0, 7);
// Before each call, RESERVE_USD is added to the month's spending in one statement, only if that keeps it within
// the limit. So questions that arrive at the same moment can't all pass a check on the same balance. The reserve
// is more than one answer can cost (about $0.004 with a full prompt and a long reply). After the call, settle()
// swaps it for what the answer cost.
export const RESERVE_USD = 0.01;
export async function reserve(d1, now, limit) {
  const row = await d1.prepare(
    `INSERT INTO chat_spend (month, usd, calls) SELECT ?1, ?2, 1 WHERE ?2 <= ?3
     ON CONFLICT (month) DO UPDATE SET usd = usd + excluded.usd, calls = calls + 1 WHERE usd + excluded.usd <= ?3
     RETURNING usd`,
  ).bind(monthOf(now), RESERVE_USD, limit).first();
  return Boolean(row);
}
export async function settle(d1, now, cost) {
  await d1.prepare("UPDATE chat_spend SET usd = MAX(0, usd + ?) WHERE month = ?").bind(cost - RESERVE_USD, monthOf(now)).run();
}
export const monthlyLimit = (env) => {
  const n = Number(env.CHAT_MONTHLY_USD);
  return Number.isFinite(n) && n >= 0 ? n : MONTHLY_USD;
};

function readHistory(value) {
  if (!Array.isArray(value)) return [];
  const turns = [];
  for (const turn of value.slice(-HISTORY_TURNS)) {
    const q = redact(clean(turn && turn.q, HISTORY_TEXT_MAX));
    const a = redact(clean(turn && turn.a, HISTORY_TEXT_MAX));
    if (q && a) turns.push({ q, a });
  }
  return turns;
}

async function readJson(request) {
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > BODY_MAX) return null;
  const text = await request.text();
  if (text.length > BODY_MAX) return null;
  try { return JSON.parse(text); } catch { return null; }
}

const sameOrigin = (request, url) => {
  const origin = request.headers.get("Origin");
  return !origin || origin === url.origin;
};

export async function chat(request, url, env, ctx, helpers, deps = {}) {
  const { json } = helpers;
  const now = deps.now ? deps.now() : Date.now();
  if (!sameOrigin(request, url)) return json({ error: "origin" }, 403);
  const input = await readJson(request);
  if (!input || typeof input !== "object") return json({ error: "body" }, 400);
  const lang = LANGS.includes(input.lang) ? input.lang : "en";
  const question = clean(input.question, QUESTION_MAX);
  if (question.length < 2) return json({ error: "question" }, 400);
  const page = typeof input.page === "string" && /^\/[\w\-./#]{0,200}$/.test(input.page) ? input.page : "";
  const address = helpers.ip(request);
  if (await helpers.overLimit(env.CHAT_LIMIT, address)) return json({ error: "busy" }, 429);
  const d1 = await chatDb(env, helpers);
  if (!d1) return json({ error: "unavailable" }, 503);
  if ((await countQuestion(d1, env, address, now, ctx)) > HOURLY_MAX) {
    return json({ error: "limit", answer: fill(REPLIES.limit[lang], lang) }, 429);
  }

  const asked = redact(question);
  const history = readHistory(input.history);
  let reply;
  let source;
  let usage = {};
  let error = null;
  if (offLimits(asked)) {
    reply = { answer: fill(REPLIES.declined[lang], lang), intent: "off_topic", answered: false };
    source = "rules";
  } else {
    let facts = null;
    if (!env.ANTHROPIC_API_KEY) error = "no-key";
    else {
      try { facts = await (deps.loadFacts || loadFacts)(env, url.origin); } catch (err) { console.error("chat: fact sheet failed", err && err.message); }
      if (!facts) error = "no-facts";
      else if (!(await reserve(d1, now, monthlyLimit(env)))) error = "monthly-limit";
    }
    if (!error) {
      try {
        reply = await askClaude(env, { facts, question: asked, history, lang }, deps.fetcher);
        usage = reply.usage;
        source = "claude";
      } catch (err) {
        usage = (err && err.usage) || {};
        error = String((err && (err.status ? `api-${err.status}` : err.message)) || "failed").slice(0, 120);
        console.error("chat: Claude failed", error);
      }
      await settle(d1, now, costOf(usage));
    }
    if (!reply) {
      reply = backupAnswer(asked, lang);
      source = "backup";
    }
  }
  const cost = costOf(usage);

  const answer = clean(reply.answer, 2000);
  const intent = INTENTS.includes(reply.intent) ? reply.intent : "off_topic";
  // Only the visitor who got the answer has this key, so only they can mark it helpful or not.
  const feedbackKey = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const saved = await d1.prepare(
    `INSERT INTO chat_log (created_at, lang, page, question, answer, intent, answered, source, model,
      input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, cost_usd, error, feedback_key)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
  ).bind(
    new Date(now).toISOString(), lang, page, asked, redact(answer), intent, reply.answered ? 1 : 0, source,
    source === "claude" || cost > 0 ? MODEL : null,
    usage.input_tokens || 0, usage.output_tokens || 0, usage.cache_read_input_tokens || 0, usage.cache_creation_input_tokens || 0,
    cost, error, feedbackKey,
  ).first();
  return json({
    id: saved ? saved.id : null,
    feedbackKey: saved ? feedbackKey : null,
    answer,
    intent,
    answered: reply.answered,
    // When the chatbot couldn't answer, the chat window offers to send Titus a message.
    offerContact: !reply.answered,
    contactUrl: `${langPrefix(lang)}about/#contact`,
    // When the visitor wants a call, the chat window shows a Book a call link and the booking form.
    book: intent === "booking",
    topic: intent === "booking" ? redact(clean(reply.topic || "", 300)) : "",
    source,
  });
}

// The visitor's helpful or not helpful mark on one answer. A second click changes it, and null takes it away.
export async function chatFeedback(request, url, env, ctx, helpers) {
  const { json } = helpers;
  if (!sameOrigin(request, url)) return json({ error: "origin" }, 403);
  const input = await readJson(request);
  if (!input || typeof input !== "object") return json({ error: "body" }, 400);
  const id = Number.isInteger(input.id) && input.id > 0 ? input.id : null;
  const key = typeof input.key === "string" && /^[0-9a-f]{32}$/.test(input.key) ? input.key : null;
  if (!id || !key || ![true, false, null].includes(input.helpful)) return json({ error: "invalid" }, 400);
  if (await helpers.overLimit(env.CHAT_LIMIT, helpers.ip(request))) return json({ error: "busy" }, 429);
  const d1 = await chatDb(env, helpers);
  if (!d1) return json({ error: "unavailable" }, 503);
  const helpful = input.helpful === null ? null : input.helpful ? 1 : 0;
  const r = await d1.prepare("UPDATE chat_log SET helpful = ? WHERE id = ? AND feedback_key = ?").bind(helpful, id, key).run();
  if (!r.meta || !r.meta.changes) return json({ error: "missing" }, 404);
  return json({ ok: true });
}

export const INTENT_NAMES = {
  about: "About Titus", experience: "Experience", humanizer: "Humanizer", scraper: "Scraper", sankofa: "Sankofa Snake",
  booking: "Booking", hiring: "Hiring or work offer", collaboration: "Collaboration or research", bug: "Bug or problem",
  contact: "Contact", off_topic: "Off-topic or abuse",
};

// A message the visitor sends Titus from the chat window, when the chatbot couldn't answer. It goes to Titus by
// email (the NOTIFY_TO address, through Cloudflare Email Service) with the question that led to it.
export async function chatMessage(request, url, env, ctx, helpers) {
  const { json } = helpers;
  if (!sameOrigin(request, url)) return json({ error: "origin" }, 403);
  const input = await readJson(request);
  if (!input || typeof input !== "object") return json({ error: "body" }, 400);
  const name = clean(input.name, NAME_MAX).replace(/\s+/g, " ");
  const email = clean(input.email, 254);
  const message = clean(input.message, MESSAGE_MAX);
  const lang = LANGS.includes(input.lang) ? input.lang : "en";
  if (!name) return json({ error: "name" }, 400);
  if (!EMAIL.test(email)) return json({ error: "email" }, 400);
  if (message.length < 2) return json({ error: "message" }, 400);
  if (await helpers.overLimit(env.CHAT_MESSAGE_LIMIT, helpers.ip(request))) return json({ error: "busy" }, 429);
  if (env.TURNSTILE_SECRET && !(await helpers.turnstile(env.TURNSTILE_SECRET, String(input.token || ""), helpers.ip(request)))) {
    return json({ error: "captcha" }, 400);
  }
  if (!env.NOTIFY_EMAIL || !env.NOTIFY_TO || !helpers.notifyFrom) return json({ error: "unavailable" }, 503);
  const d1 = await chatDb(env, helpers);
  const chatId = Number.isInteger(input.chatId) && input.chatId > 0 ? input.chatId : null;
  const row = d1 && chatId ? await d1.prepare("SELECT question, answer, intent, page FROM chat_log WHERE id = ?").bind(chatId).first() : null;
  const intent = row ? INTENT_NAMES[row.intent] || row.intent : "Unknown";
  const text = [
    `${name} sent you a message from the chatbot on titusnyarkonde.com.`,
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Language: ${lang}`,
    row ? `Page: ${row.page || "(unknown)"}` : null,
    `Intent: ${intent}`,
    "",
    "Message:",
    message,
    row ? `\nThe question they asked the chatbot:\n${row.question}\n\nThe chatbot's answer:\n${row.answer}` : null,
    "",
    "Reply to them at the email address above.",
  ].filter((line) => line !== null).join("\n");
  try {
    await env.NOTIFY_EMAIL.send({
      to: env.NOTIFY_TO,
      from: { email: helpers.notifyFrom.email, name: "titusnyarkonde.com chatbot" },
      subject: `Chatbot message from ${name} (${intent})`.slice(0, 200),
      text,
    });
  } catch (err) {
    console.error("chat message email failed", err && (err.code || err.message));
    return json({ error: "failed" }, 502);
  }
  if (row) await d1.prepare("UPDATE chat_log SET contacted = 1 WHERE id = ?").bind(chatId).run();
  return json({ ok: true });
}
