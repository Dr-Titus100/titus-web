// The Checker page's Humanize API.
//
//   POST /api/humanize   { text, mode, options, lang, token } -> a stream of JSON lines:
//                        {"t":"text","v":"..."} as the reply is written, then {"t":"done","id":1,"stop":"end_turn"}
//                        or {"t":"error","error":"..."}. A request that fails a check before Claude is called gets
//                        a plain JSON answer with { error } and a status code instead.
//
// Modes (claude.js): default (light edit, or a full rewrite with options.full), review, feedback, short, boost,
// paraphrase and target (options.length, options.unit and options.exact). The Word rarity check runs in the
// browser and is refused here.
//
// Limits: texts up to 1,000 words, 5 runs a day from one visitor (counted in D1 under a hash of the day and the
// IP address, so no address is stored and visits can't be linked across days), a burst limit from the
// HUMANIZE_LIMIT binding, a Turnstile check when TURNSTILE_SECRET is set, and HUMANIZE_MONTHLY_USD (default $10)
// of Claude spending each calendar month (UTC), separate from the chatbot's. Set a spending limit in the Anthropic
// Console too, as a second safeguard.
//
// Every run is saved in humanize_log with its mode, language, text, reply, token counts and cost, for Titus to
// review. Email addresses and phone numbers are blanked in the log. The text goes to Claude as the visitor wrote
// it, because blanking it there would change the text they asked to have edited. The log keeps no IP address and
// is never deleted automatically.
import { streamHumanize, loadSkill, costOf, MODEL, MODES } from "./claude.js";
import { redact } from "../chat/index.js";

const LANGS = ["en", "es", "fr"];
export const DAILY_MAX = 5;
export const WORDS_MAX = 1000;
const CHARS_MAX = 12000;
const BODY_MAX = 20000;
const MONTHLY_USD = 10;
const UNITS = ["characters", "words", "pages"];
const TARGET_MAX = { characters: 12000, words: 2000, pages: 8 };

// Before each run, RESERVE_USD is added to the month's spending in one statement, only if that keeps it within
// the limit, so runs that start together can't all pass a check on the same balance. The reserve is more than one
// run can cost (about $0.28 with a cache write, a full reply and the most thinking). After the run, settle() swaps
// it for what the run cost.
export const RESERVE_USD = 0.3;

export const wordCount = (text) => (String(text).match(/\S+/g) || []).length;

// Removes control characters (tabs and line breaks stay), trims and caps the length. Hidden characters the skill
// should see, such as zero-width spaces, stay too: the page counts them before and after.
function clean(value, max) {
  return String(value ?? "")
    .normalize("NFC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, max);
}

// The options a mode takes, checked and trimmed to what it uses. Returns null when they don't make sense.
export function readOptions(mode, raw) {
  const o = raw && typeof raw === "object" ? raw : {};
  if (mode === "default") return { full: o.full === true };
  if (mode !== "target") return {};
  const unit = UNITS.includes(o.unit) ? o.unit : null;
  const length = Number(o.length);
  if (!unit || !Number.isInteger(length) || length < 1 || length > TARGET_MAX[unit]) return null;
  return { length, unit, exact: o.exact === true };
}

let schemaReady = false;
export function forgetHumanizeSchema() { schemaReady = false; }
async function humanizeDb(env, helpers) {
  const d1 = await helpers.db(env);
  if (!d1 || schemaReady) return d1;
  await d1.batch([
    d1.prepare(`CREATE TABLE IF NOT EXISTS humanize_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      lang TEXT NOT NULL,
      mode TEXT NOT NULL,
      options TEXT NOT NULL,
      words INTEGER NOT NULL,
      input TEXT NOT NULL,
      output TEXT NOT NULL,
      stop_reason TEXT,
      model TEXT,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      cache_read_tokens INTEGER NOT NULL DEFAULT 0,
      cache_write_tokens INTEGER NOT NULL DEFAULT 0,
      cost_usd REAL NOT NULL DEFAULT 0,
      error TEXT
    )`),
    d1.prepare("CREATE INDEX IF NOT EXISTS humanize_log_by_time ON humanize_log (created_at)"),
    // Claude's spending for Humanize per calendar month (UTC), such as "2027-01".
    d1.prepare("CREATE TABLE IF NOT EXISTS humanize_spend (month TEXT PRIMARY KEY, usd REAL NOT NULL DEFAULT 0, calls INTEGER NOT NULL DEFAULT 0)"),
    // Runs per visitor per day. The key is a hash of the day and the IP address, so it can't be traced back or
    // linked to the same visitor on another day. Rows from earlier days are removed.
    d1.prepare("CREATE TABLE IF NOT EXISTS humanize_rate (day TEXT NOT NULL, visitor TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (day, visitor))"),
  ]);
  schemaReady = true;
  return d1;
}
export { humanizeDb };

async function sha256(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Counts this run against the visitor's day and returns the count including it, with a way to give it back
// when the run fails before Claude answers.
async function countRun(d1, env, ipAddress, now, ctx) {
  const day = new Date(now).toISOString().slice(0, 10);
  const visitor = (await sha256(`${day}|${ipAddress}|${env.CHAT_SALT || "titus-web-humanize"}`)).slice(0, 32);
  const row = await d1.prepare(
    "INSERT INTO humanize_rate (day, visitor, count) VALUES (?, ?, 1) ON CONFLICT (day, visitor) DO UPDATE SET count = count + 1 RETURNING count",
  ).bind(day, visitor).first();
  const cleanup = d1.prepare("DELETE FROM humanize_rate WHERE day < ?").bind(day).run();
  if (ctx && ctx.waitUntil) ctx.waitUntil(cleanup); else await cleanup;
  const giveBack = () => d1.prepare("UPDATE humanize_rate SET count = MAX(0, count - 1) WHERE day = ? AND visitor = ?").bind(day, visitor).run();
  return { count: row ? Number(row.count) : 1, giveBack };
}

const monthOf = (now) => new Date(now).toISOString().slice(0, 7);
export async function reserve(d1, now, limit) {
  const row = await d1.prepare(
    `INSERT INTO humanize_spend (month, usd, calls) SELECT ?1, ?2, 1 WHERE ?2 <= ?3
     ON CONFLICT (month) DO UPDATE SET usd = usd + excluded.usd, calls = calls + 1 WHERE usd + excluded.usd <= ?3
     RETURNING usd`,
  ).bind(monthOf(now), RESERVE_USD, limit).first();
  return Boolean(row);
}
async function settle(d1, now, cost) {
  await d1.prepare("UPDATE humanize_spend SET usd = MAX(0, usd + ?) WHERE month = ?").bind(cost - RESERVE_USD, monthOf(now)).run();
}
export const monthlyLimit = (env) => {
  const n = Number(env.HUMANIZE_MONTHLY_USD);
  return Number.isFinite(n) && n >= 0 ? n : MONTHLY_USD;
};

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

export async function humanize(request, url, env, ctx, helpers, deps = {}) {
  const { json } = helpers;
  const now = deps.now ? deps.now() : Date.now();
  if (!sameOrigin(request, url)) return json({ error: "origin" }, 403);
  const input = await readJson(request);
  if (!input || typeof input !== "object") return json({ error: "body" }, 400);
  const lang = LANGS.includes(input.lang) ? input.lang : "en";
  if (input.mode === "rarity") return json({ error: "local" }, 400);
  const mode = MODES.includes(input.mode) ? input.mode : null;
  if (!mode) return json({ error: "mode" }, 400);
  const options = readOptions(mode, input.options);
  if (!options) return json({ error: "options" }, 400);
  const text = clean(input.text, CHARS_MAX + 1);
  const words = wordCount(text);
  if (words < 1) return json({ error: "text" }, 400);
  if (words > WORDS_MAX || text.length > CHARS_MAX) return json({ error: "too-long", max: WORDS_MAX }, 413);
  if (!env.ANTHROPIC_API_KEY) return json({ error: "unavailable" }, 503);

  const address = helpers.ip(request);
  if (await helpers.overLimit(env.HUMANIZE_LIMIT, address)) return json({ error: "busy" }, 429);
  if (env.TURNSTILE_SECRET && !(await helpers.turnstile(env.TURNSTILE_SECRET, String(input.token || ""), address))) {
    return json({ error: "turnstile" }, 403);
  }
  const d1 = await humanizeDb(env, helpers);
  if (!d1) return json({ error: "unavailable" }, 503);
  const skill = await (deps.loadSkill || loadSkill)(env, url.origin);
  if (!skill) return json({ error: "unavailable" }, 503);
  const run = await countRun(d1, env, address, now, ctx);
  if (run.count > DAILY_MAX) {
    // Take this request back off the count, so a run still in progress that fails can free its place.
    await run.giveBack();
    return json({ error: "daily", max: DAILY_MAX }, 429);
  }
  if (!(await reserve(d1, now, monthlyLimit(env)))) {
    await run.giveBack();
    return json({ error: "budget" }, 429);
  }

  const encoder = new TextEncoder();
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const send = (obj) => writer.write(encoder.encode(JSON.stringify(obj) + "\n")).catch(() => {});

  const work = (async () => {
    let output = "";
    let usage = {};
    let started = false;
    let finished = false;
    let stop = null;
    let error = null;
    try {
      const stream = streamHumanize(env, { skill, text, mode, options }, deps.fetcher);
      for await (const event of stream) {
        // Keep the token counts as they arrive, so a stream that breaks partway is still charged.
        if (event.type === "message_start" && event.message) {
          started = true;
          usage = { ...(event.message.usage || {}) };
        } else if (event.type === "message_delta" && event.usage) {
          finished = true;
          usage = { ...usage, ...event.usage };
        }
        if (event.type === "content_block_delta" && event.delta && event.delta.type === "text_delta") {
          output += event.delta.text;
          await send({ t: "text", v: event.delta.text });
        }
      }
      const message = await stream.finalMessage();
      finished = true;
      usage = message.usage || usage;
      stop = message.stop_reason;
      if (stop === "refusal") error = "refused";
      else if (stop === "max_tokens") error = "too-long";
      else if (stop !== "end_turn") error = `stop-${stop}`;
      else if (!output.trim()) error = "empty";
    } catch (err) {
      error = "claude";
      console.error("humanize: Claude failed", err && err.message ? err.message : err);
    }
    // A run that started but never reported its final output count may have used up to the reserve, so it
    // keeps the reserve. A request that failed before Claude started costs nothing.
    const cost = started && !finished ? Math.max(costOf(usage), RESERVE_USD) : costOf(usage);
    let id = null;
    try {
      await settle(d1, now, cost);
      if (error) await run.giveBack();
      const row = await d1.prepare(
        `INSERT INTO humanize_log (created_at, lang, mode, options, words, input, output, stop_reason, model,
          input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, cost_usd, error)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      ).bind(
        new Date(now).toISOString(), lang, mode, JSON.stringify(options), words, redact(text), redact(output), stop, MODEL,
        usage.input_tokens || 0, usage.output_tokens || 0, usage.cache_read_input_tokens || 0,
        usage.cache_creation_input_tokens || 0, cost, error,
      ).first();
      id = row ? row.id : null;
    } catch (err) {
      console.error("humanize: saving the run failed", err && err.message ? err.message : err);
    }
    await send(error ? { t: "error", error } : { t: "done", id, stop });
    await writer.close().catch(() => {});
  })();
  if (ctx && ctx.waitUntil) ctx.waitUntil(work);

  return new Response(readable, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
