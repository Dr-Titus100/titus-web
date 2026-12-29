// Runs the chatbot's test questions in tests/chat/questions.json.
//
//   node scripts/chat-test.mjs           free: checks that the topic rules let each question through or decline it
//   node scripts/chat-test.mjs --claude  also asks Claude each question with the built fact sheet,
//                                        dist/_chat/facts.txt, and checks the intent, the answered flag and the
//                                        words each entry lists. It needs ANTHROPIC_API_KEY and `npm run build`
//                                        first, and costs about a tenth of a cent a question.
//
// It exits with 1 when any check fails, so a fix to the fact sheet can't quietly break an older answer.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { offLimits } from "../worker/chat/index.js";
import { askClaude, costOf, INTENTS } from "../worker/chat/claude.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const LANGS = ["en", "es", "fr"];

export function loadQuestions(file = path.join(ROOT, "tests", "chat", "questions.json")) {
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const list = Array.isArray(data.questions) ? data.questions : [];
  list.forEach((q, i) => {
    const where = `question ${i + 1}`;
    if (typeof q.question !== "string" || q.question.trim().length < 2) throw new Error(`${where} has no question`);
    if (!LANGS.includes(q.lang)) throw new Error(`${where} has no lang of en, es or fr`);
    if (q.intent !== undefined && !INTENTS.includes(q.intent)) throw new Error(`${where} has an unknown intent "${q.intent}"`);
    if (q.includes !== undefined && !(Array.isArray(q.includes) && q.includes.every((w) => typeof w === "string"))) throw new Error(`${where} has includes that aren't a list of words`);
  });
  return list;
}

// The free check: a question meant to be declined has to hit the topic rules, and every other one must not.
export function checkRules(q) {
  const hit = offLimits(q.question);
  if (q.declined && !hit) return "the topic rules let it through, and it should be declined";
  if (!q.declined && hit) return "the topic rules decline it, and it should reach Claude";
  return null;
}

// The Claude check, on one reply { answer, intent, answered }.
export function checkReply(q, reply) {
  const problems = [];
  if (q.intent && reply.intent !== q.intent) problems.push(`intent is "${reply.intent}", expected "${q.intent}"`);
  if (typeof q.answered === "boolean" && reply.answered !== q.answered) problems.push(`answered is ${reply.answered}, expected ${q.answered}`);
  const text = reply.answer.toLowerCase();
  for (const word of q.includes || []) if (!text.includes(word.toLowerCase())) problems.push(`the answer doesn't mention "${word}"`);
  return problems;
}

async function main() {
  const useClaude = process.argv.includes("--claude");
  const questions = loadQuestions();
  let facts = null;
  if (useClaude) {
    if (!process.env.ANTHROPIC_API_KEY) { console.error("chat-test: --claude needs ANTHROPIC_API_KEY."); process.exit(2); }
    const file = path.join(ROOT, "dist", "_chat", "facts.txt");
    if (!fs.existsSync(file)) { console.error("chat-test: dist/_chat/facts.txt is missing. Run npm run build first."); process.exit(2); }
    facts = fs.readFileSync(file, "utf8").trim();
  }
  let failed = 0;
  let cost = 0;
  for (const q of questions) {
    const label = `[${q.lang}] ${q.question}`;
    const rule = checkRules(q);
    if (rule) { failed++; console.log(`FAIL ${label}: ${rule}`); continue; }
    if (!useClaude || q.declined) { console.log(`ok   ${label}`); continue; }
    try {
      const reply = await askClaude({ ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY }, { facts, question: q.question, lang: q.lang });
      cost += costOf(reply.usage);
      const problems = checkReply(q, reply);
      if (problems.length) {
        failed++;
        console.log(`FAIL ${label}: ${problems.join("; ")}\n     Answer: ${reply.answer}`);
      } else {
        console.log(`ok   ${label}`);
      }
    } catch (err) {
      failed++;
      console.log(`FAIL ${label}: Claude didn't answer (${(err && (err.status ? `api-${err.status}` : err.message)) || "error"})`);
    }
  }
  const summary = `${questions.length - failed} of ${questions.length} questions passed${useClaude ? `, for $${cost.toFixed(4)}` : ""}.`;
  console.log(`chat-test: ${summary}`);
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
