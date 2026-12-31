// One Claude spending limit per calendar month (UTC), shared by everything on the site that calls Claude: the
// chatbot, the comment and chat translations, and Humanize on the Checker page. Each feature keeps its own row in
// its own table (chat_spend or humanize_spend), and every reserve checks the two tables together.
//
// CLAUDE_MONTHLY_USD sets the shared limit in US dollars. The default is 10. CHAT_MONTHLY_USD, the older name,
// still works when CLAUDE_MONTHLY_USD isn't set.

export const MONTHLY_USD = 10;
const TABLES = ["chat_spend", "humanize_spend"];

export const spendTables = (d1) =>
  TABLES.map((t) => d1.prepare(`CREATE TABLE IF NOT EXISTS ${t} (month TEXT PRIMARY KEY, usd REAL NOT NULL DEFAULT 0, calls INTEGER NOT NULL DEFAULT 0)`));

export const monthOf = (now) => new Date(now).toISOString().slice(0, 7);

export const monthlyLimit = (env) => {
  for (const v of [env.CLAUDE_MONTHLY_USD, env.CHAT_MONTHLY_USD]) {
    if (v === undefined || v === null || v === "") continue;
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) return n;
  }
  return MONTHLY_USD;
};

// What the other features have spent this month, as SQL that reads the month from ?1.
const others = (table) =>
  TABLES.filter((t) => t !== table).map((t) => `COALESCE((SELECT usd FROM ${t} WHERE month = ?1), 0)`).join(" + ") || "0";

// Adds `amount` to this feature's month in one statement, only if the site's total stays within the limit. So
// calls that arrive at the same moment can't all pass a check on the same balance.
export async function reserve(d1, now, table, amount, limit) {
  if (!TABLES.includes(table)) throw new Error(`unknown spend table ${table}`);
  const rest = others(table);
  const row = await d1.prepare(
    `INSERT INTO ${table} (month, usd, calls) SELECT ?1, ?2, 1 WHERE ?2 + ${rest} <= ?3
     ON CONFLICT (month) DO UPDATE SET usd = usd + excluded.usd, calls = calls + 1 WHERE usd + excluded.usd + ${rest} <= ?3
     RETURNING usd`,
  ).bind(monthOf(now), amount, limit).first();
  return Boolean(row);
}

// Swaps the reserve for what the call cost.
export async function settle(d1, now, table, amount, cost) {
  if (!TABLES.includes(table)) throw new Error(`unknown spend table ${table}`);
  await d1.prepare(`UPDATE ${table} SET usd = MAX(0, usd + ?) WHERE month = ?`).bind(cost - amount, monthOf(now)).run();
}

// The month's spending and calls for each feature and in total.
export async function monthSpend(d1, month) {
  const rows = await Promise.all(TABLES.map((t) => d1.prepare(`SELECT usd, calls FROM ${t} WHERE month = ?`).bind(month).first()));
  const by = Object.fromEntries(TABLES.map((t, i) => [t, { usd: rows[i] ? Number(rows[i].usd) : 0, calls: rows[i] ? Number(rows[i].calls) : 0 }]));
  return { by, usd: Object.values(by).reduce((a, b) => a + b.usd, 0), calls: Object.values(by).reduce((a, b) => a + b.calls, 0) };
}
