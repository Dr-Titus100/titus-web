// The site's one Claude spending limit, shared by the chatbot and Humanize (worker/spend.js).
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { spendTables, reserve, settle, monthlyLimit, monthSpend } from "../spend.js";

// A small D1 stand-in on node:sqlite, enough for these statements.
function fakeD1() {
  const sql = new DatabaseSync(":memory:");
  const stmt = (q, args = []) => ({
    bind: (...a) => stmt(q, a),
    first: async () => sql.prepare(q).get(...args) ?? null,
    run: async () => sql.prepare(q).run(...args),
    all: async () => ({ results: sql.prepare(q).all(...args) }),
  });
  return { sql, prepare: (q) => stmt(q) };
}

const NOW = Date.parse("2027-01-15T12:00:00Z");

test("the limit reads CLAUDE_MONTHLY_USD, then the older CHAT_MONTHLY_USD, then defaults to 10", () => {
  assert.equal(monthlyLimit({ CLAUDE_MONTHLY_USD: "4" }), 4);
  assert.equal(monthlyLimit({ CHAT_MONTHLY_USD: "6" }), 6);
  assert.equal(monthlyLimit({ CLAUDE_MONTHLY_USD: "4", CHAT_MONTHLY_USD: "6" }), 4);
  assert.equal(monthlyLimit({}), 10);
  assert.equal(monthlyLimit({ CLAUDE_MONTHLY_USD: "nope" }), 10);
});

test("both features draw on one limit", async () => {
  const d1 = fakeD1();
  for (const s of spendTables(d1)) await s.run();
  assert.ok(await reserve(d1, NOW, "chat_spend", 6, 10));
  assert.ok(await reserve(d1, NOW, "humanize_spend", 3, 10));
  assert.equal(await reserve(d1, NOW, "humanize_spend", 2, 10), false, "6 + 3 + 2 would pass 10");
  assert.equal(await reserve(d1, NOW, "chat_spend", 2, 10), false, "the chatbot sees Humanize's spending too");
  assert.ok(await reserve(d1, NOW, "chat_spend", 1, 10), "exactly 10 still fits");
  await settle(d1, NOW, "humanize_spend", 3, 0.5);
  const m = await monthSpend(d1, "2027-01");
  assert.equal(m.by.chat_spend.usd, 7);
  assert.equal(m.by.humanize_spend.usd, 0.5);
  assert.equal(m.usd, 7.5);
  assert.equal(m.calls, 3);
  // A new month starts from zero for both.
  assert.ok(await reserve(d1, Date.parse("2027-02-01T00:00:00Z"), "humanize_spend", 9, 10));
});
