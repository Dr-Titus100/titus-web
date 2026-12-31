// Titus's review page for the chatbot's saved questions and answers, /admin/chats/.
//
//   GET  /api/chat/admin            the newest matching rows, 100 at a time, with counts and this month's spending
//   GET  /api/chat/admin?format=csv every matching row as a CSV file
//   POST /api/chat/admin            { action: "delete", ids: [...] } deletes up to 500 rows
//
// Filters, as query parameters: show (all, unanswered, unhelpful, helpful, unrated, contacted, backup, errors),
// intent (one of INTENTS), lang (en, es or fr), q (text in the question or the answer) and before (a row id, for
// the next page). Every request needs the COMMENTS_ADMIN_TOKEN secret, the same token as comment moderation.
import { chatDb, INTENT_NAMES } from "./index.js";
import { INTENTS } from "./claude.js";
import { monthSpend, monthlyLimit } from "../spend.js";

const PAGE = 100;
const CSV_MAX = 50000;
const DELETE_MAX = 500;
const SHOWS = {
  all: "1 = 1",
  unanswered: "answered = 0",
  unhelpful: "helpful = 0",
  helpful: "helpful = 1",
  unrated: "helpful IS NULL",
  contacted: "contacted = 1",
  backup: "source = 'backup'",
  errors: "error IS NOT NULL",
};
const COLUMNS = "id, created_at AS created, lang, page, question, answer, intent, answered, source, helpful, contacted, cost_usd AS cost, error";

// The WHERE clause and its values for the request's filters. Only fixed SQL is built here, and every value
// the visitor typed goes in as a bound parameter.
export function filters(params) {
  const where = [SHOWS[params.get("show")] || SHOWS.all];
  const args = [];
  const intent = params.get("intent");
  if (INTENTS.includes(intent)) { where.push("intent = ?"); args.push(intent); }
  const lang = params.get("lang");
  if (["en", "es", "fr"].includes(lang)) { where.push("lang = ?"); args.push(lang); }
  const q = String(params.get("q") || "").trim().slice(0, 200);
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    where.push("(question LIKE ? ESCAPE '\\' OR answer LIKE ? ESCAPE '\\')");
    args.push(like, like);
  }
  return { sql: where.join(" AND "), args };
}

// One CSV cell. A cell that starts with = + - @ or a tab could run as a formula in a spreadsheet, so it gets a
// leading apostrophe.
export function cell(value) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const HEAD = ["id", "time_utc", "language", "page", "question", "answer", "intent", "answered", "source", "helpful", "messaged_titus", "cost_usd", "error"];
const csvRow = (r) => [
  r.id, r.created, r.lang, r.page, r.question, r.answer, INTENT_NAMES[r.intent] || r.intent, r.answered ? "yes" : "no", r.source,
  r.helpful === 1 ? "yes" : r.helpful === 0 ? "no" : "", r.contacted ? "yes" : "no", Number(r.cost || 0).toFixed(6), r.error || "",
].map(cell).join(",");

export async function chatAdmin(request, url, env, helpers) {
  const { json } = helpers;
  // A short token could be guessed, so the review page stays off until the secret is long enough.
  if (!env.COMMENTS_ADMIN_TOKEN || env.COMMENTS_ADMIN_TOKEN.length < 32) return json({ error: "admin-off" }, 503);
  const origin = request.headers.get("Origin");
  if (request.method === "POST" && origin && origin !== url.origin) return json({ error: "origin" }, 403);
  if (await helpers.overLimit(env.ADMIN_LIMIT, helpers.ip(request))) return json({ error: "busy" }, 429);
  const given = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!given || !(await helpers.sameToken(given, env.COMMENTS_ADMIN_TOKEN))) return json({ error: "token" }, 401);
  const d1 = await chatDb(env, helpers);
  if (!d1) return json({ error: "unavailable" }, 503);

  if (request.method === "POST") {
    let input;
    try { input = await request.json(); } catch { return json({ error: "invalid" }, 400); }
    if (!input || input.action !== "delete" || !Array.isArray(input.ids)) return json({ error: "invalid" }, 400);
    const ids = [...new Set(input.ids.filter((n) => Number.isInteger(n) && n > 0))].slice(0, DELETE_MAX);
    if (!ids.length) return json({ error: "invalid" }, 400);
    const results = await d1.batch(ids.map((id) => d1.prepare("DELETE FROM chat_log WHERE id = ?").bind(id)));
    const deleted = results.reduce((n, r) => n + Number((r && r.meta && r.meta.changes) || 0), 0);
    return json({ deleted });
  }

  const { sql, args } = filters(url.searchParams);
  if (url.searchParams.get("format") === "csv") {
    const rows = (await d1.prepare(`SELECT ${COLUMNS} FROM chat_log WHERE ${sql} ORDER BY id DESC LIMIT ?`).bind(...args, CSV_MAX).all()).results;
    const body = `\uFEFF${[HEAD.join(","), ...rows.map(csvRow)].join("\r\n")}\r\n`;
    return new Response(body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="chatbot-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const before = Number(url.searchParams.get("before"));
  const page = Number.isInteger(before) && before > 0 ? " AND id < ?" : "";
  const month = new Date().toISOString().slice(0, 7);
  const [rows, total, counts, spend] = await Promise.all([
    d1.prepare(`SELECT ${COLUMNS} FROM chat_log WHERE ${sql}${page} ORDER BY id DESC LIMIT ?`).bind(...args, ...(page ? [before] : []), PAGE + 1),
    d1.prepare(`SELECT COUNT(*) AS n FROM chat_log WHERE ${sql}`).bind(...args),
    d1.prepare(`SELECT COUNT(*) AS all_rows, COALESCE(SUM(answered = 0), 0) AS unanswered, COALESCE(SUM(helpful = 0), 0) AS unhelpful,
      COALESCE(SUM(helpful = 1), 0) AS helpful, COALESCE(SUM(contacted = 1), 0) AS contacted FROM chat_log`),
  ].map((s) => s.all()).concat([monthSpend(d1, month)]));
  const list = rows.results.slice(0, PAGE);
  return json({
    rows: list,
    next: rows.results.length > PAGE ? list[list.length - 1].id : null,
    total: total.results[0].n,
    counts: counts.results[0],
    // The limit is shared with Humanize, so the total and the Humanize part are both shown.
    spend: { month, usd: spend.usd, calls: spend.calls, chat: spend.by.chat_spend, humanize: spend.by.humanize_spend, limit: monthlyLimit(env) },
    intents: Object.fromEntries(INTENTS.map((i) => [i, INTENT_NAMES[i] || i])),
  });
}
