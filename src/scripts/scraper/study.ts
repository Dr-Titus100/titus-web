// The worked study on the Plan a study tab. It takes the made-up bike lane posts from the Try it tab
// through a whole study, one question at a time: the hypothesis, the query dictionary, the sources and
// dates, the ethics checks, cleaning, tone with Wilson intervals, the tests, the words and the findings.
// Every number on the page comes from the same code the Try it tab uses. Nothing is sent anywhere.
import { Query, splitList, type MatchType } from "./query";
import { topTerms, wilson } from "./analyze";
import { parseLexicon, compound, label, type Lexicon } from "./vader";
import { samplePosts, sampleQuery } from "../../data/scraper/sample";
import { msgs } from "../../i18n/scraper/msgs";

const m = msgs();
const S = m.study;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const OPENED = "2026-04-06";
const pct = m.pct;

let lexicon: Promise<Lexicon> | null = null;
const loadLexicon = () => (lexicon ??= import("../../data/scraper/vader-lexicon.txt?raw").then((m) => parseLexicon(m.default)));

type Status = "kept" | "duplicate" | "false match" | "no match";
interface Row { n: number; date: string; platform: string; text: string; status: Status; type: MatchType; rule: string; score: number; tone: string }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, cls?: string) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

// The sample posts are English, so their cells say so on the Spanish and French pages.
const enTd = (t: string) => { const e = el("td", t); if (m.lang !== "en") e.lang = "en"; return e; };

function query(): Query {
  return new Query({
    kind: "hashtag",
    value: $<HTMLInputElement>("st-value").value.trim() || sampleQuery.value,
    aliases: splitList($<HTMLInputElement>("st-alias").value),
    counter: splitList($<HTMLInputElement>("st-counter").value),
    exclude: splitList($<HTMLInputElement>("st-exclude").value),
  });
}

// Collect and clean the sample the way the tool does: exact duplicates merge, the exclude list removes
// false matches, and posts that match nothing in the dictionary are left out.
function clean(q: Query, lex: Lexicon): Row[] {
  const seen = new Set<string>();
  return samplePosts.map(([date, platform, text], i) => {
    const key = `${platform}\u0000${text.toLowerCase().replace(/\s+/g, " ").trim()}`;
    const base = { n: i + 1, date, platform, text, type: "" as MatchType, rule: "", score: 0, tone: "" };
    if (seen.has(key)) return { ...base, status: "duplicate" as Status };
    seen.add(key);
    const low = text.toLowerCase();
    if (q.q.exclude.some((x) => low.includes(x.toLowerCase()))) return { ...base, status: "false match" as Status };
    const m = q.match(text);
    if (!m.type) return { ...base, status: "no match" as Status };
    const score = compound(lex, text);
    return { ...base, status: "kept" as Status, type: m.type, rule: m.rule, score, tone: label(score) };
  });
}

interface Share { n: number; k: number; p: number; lo: number; hi: number }
const share = (rows: Row[], tone: string): Share => {
  const k = rows.filter((r) => r.tone === tone).length;
  const [p, lo, hi] = wilson(k, rows.length);
  return { n: rows.length, k, p, lo, hi };
};
const overlap = (a: Share, b: Share) => a.lo <= b.hi && b.lo <= a.hi;

// A bar from 0 to 100% with the share and its interval drawn on it.
function intervalBar(name: string, s: Share, cls: string) {
  const row = el("div", undefined, "st-bar");
  row.append(el("span", name, "st-bar-name"));
  const track = el("span", undefined, "st-track");
  const fill = el("span", undefined, `st-fill ${cls}`);
  fill.style.width = `${(s.p || 0) * 100}%`;
  const whisker = el("span", undefined, "st-ci");
  whisker.style.left = `${(s.lo || 0) * 100}%`;
  whisker.style.width = `${((s.hi || 0) - (s.lo || 0)) * 100}%`;
  track.append(fill, whisker);
  row.append(track, el("span", s.n ? `${pct(s.p)} (${s.k}/${s.n})` : S.noPosts, "st-bar-val"));
  return row;
}

let rows: Row[] = [];
const mine = new Map<number, string>();

async function analyse() {
  const lex = await loadLexicon();
  const q = query();
  rows = clean(q, lex);
  showDictionary(q);
  showFunnel();
  showTone();
  showTests();
  showWords(q);
  showFindings();
}

function showDictionary(q: Query) {
  const body = $("st-dict");
  body.replaceChildren(...q.variants().map((v) => {
    const tr = el("tr");
    const c = el("td");
    c.append(el("code", v.variant));
    tr.append(c, el("td", m.w(v.type)), el("td", m.w(v.role)));
    return tr;
  }));
}

function testPost() {
  const text = $<HTMLInputElement>("st-test").value;
  const out = $("st-test-out");
  if (!text.trim()) { out.textContent = S.typePost; return; }
  const q = query();
  const low = text.toLowerCase();
  const hit = q.q.exclude.find((x) => low.includes(x.toLowerCase()));
  if (hit) { out.textContent = S.dropped(hit); return; }
  const hm = q.match(text);
  out.textContent = hm.type === "hashtag" ? S.keptTag(hm.rule)
    : hm.type === "phrase" ? S.keptPhrase(hm.rule)
    : hm.type === "counter" ? S.keptCounter(hm.rule)
    : S.notCollected;
}

function showFunnel() {
  const count = (s: Status) => rows.filter((r) => r.status === s).length;
  const kept = rows.filter((r) => r.status === "kept");
  const steps: [string, number][] = [
    [S.funnel[0], rows.length],
    [S.funnel[1], -count("duplicate")],
    [S.funnel[2], -count("false match")],
    [S.funnel[3], -count("no match")],
    [S.funnel[4], kept.length],
  ];
  $("st-funnel").replaceChildren(...steps.map(([k, v], i) => {
    const li = el("li");
    li.append(el("span", k), el("strong", i === 0 || i === steps.length - 1 ? String(v) : `${v}`));
    return li;
  }));
  const types = (t: MatchType) => kept.filter((r) => r.type === t).length;
  $("st-types").textContent = S.types(kept.length, types("hashtag"), types("phrase"), types("counter"));
  const body = $("st-posts");
  body.replaceChildren(...rows.map((r) => {
    const tr = el("tr");
    if (r.status !== "kept") tr.className = "st-dropped";
    tr.append(el("td", String(r.n), "num"), el("td", r.date), el("td", r.platform), enTd(r.text), el("td", r.status === "kept" ? S.keptAs(m.w(r.type)) : m.w(r.status)));
    return tr;
  }));
}

function showTone() {
  const kept = rows.filter((r) => r.status === "kept");
  const body = $("st-tone");
  body.replaceChildren(...kept.map((r) => {
    const tr = el("tr");
    const sel = el("select");
    sel.setAttribute("aria-label", S.yourLabel(r.n));
    for (const [v, t] of [["", S.choose], ["positive", m.w("positive")], ["neutral", m.w("neutral")], ["negative", m.w("negative")]]) {
      const o = el("option", t);
      o.value = v;
      sel.append(o);
    }
    sel.value = mine.get(r.n) ?? "";
    sel.addEventListener("change", () => { if (sel.value) mine.set(r.n, sel.value); else mine.delete(r.n); agreement(); });
    const you = el("td");
    you.append(sel);
    tr.append(el("td", String(r.n), "num"), enTd(r.text), el("td", m.dec(r.score), "num"), el("td", m.w(r.tone), `st-${r.tone}`), you);
    return tr;
  }));
  agreement();
}

function agreement() {
  const kept = rows.filter((r) => r.status === "kept" && mine.has(r.n));
  const out = $("st-agree");
  if (!kept.length) { out.textContent = S.labelFew; return; }
  const same = kept.filter((r) => mine.get(r.n) === r.tone);
  const miss = kept.filter((r) => mine.get(r.n) !== r.tone).map((r) => r.n);
  out.textContent = S.agree(kept.length, same.length, pct(same.length / kept.length), miss);
}

function groups() {
  const kept = rows.filter((r) => r.status === "kept");
  const main = kept.filter((r) => r.type !== "counter");
  const counter = kept.filter((r) => r.type === "counter");
  const before = kept.filter((r) => r.date < OPENED);
  const after = kept.filter((r) => r.date >= OPENED);
  return { kept, main, counter, before, after };
}

function showTests() {
  const g = groups();
  const posMain = share(g.main, "positive");
  const negMain = share(g.main, "negative");
  $("st-h1").replaceChildren(intervalBar(S.positive, posMain, "pos"), intervalBar(S.negative, negMain, "neg"));
  $("st-h1-out").textContent = S.h1(posMain, negMain, overlap(posMain, negMain));

  const posBefore = share(g.before, "positive");
  const posAfter = share(g.after, "positive");
  $("st-h2").replaceChildren(intervalBar(S.before, posBefore, "pos"), intervalBar(S.after, posAfter, "pos"));
  $("st-h2-out").textContent = S.h2(posBefore, posAfter, overlap(posBefore, posAfter));

  const posCounter = share(g.counter, "positive");
  $("st-h3").replaceChildren(intervalBar(S.main, posMain, "pos"), intervalBar(S.counter, posCounter, "pos"));
  $("st-h3-out").textContent = S.h3(posMain, posCounter, overlap(posMain, posCounter));
}

function showWords(q: Query) {
  const g = groups();
  const stop = q.stopwords();
  const list = (id: string, rs: Row[]) => {
    $(id).replaceChildren(...topTerms(rs.map((r) => r.text), stop, 8).map(([w, c]) => {
      const li = el("li");
      li.append(el("span", w), el("span", String(c), "num"));
      return li;
    }));
  };
  list("st-words-before", g.before);
  list("st-words-after", g.after);
}

function showFindings() {
  const g = groups();
  const stop = query().stopwords();
  const words = (rs: Row[]) => S.words(topTerms(rs.map((r) => r.text), stop, 4).map(([t]) => t));
  const posMain = share(g.main, "positive");
  const negMain = share(g.main, "negative");
  const posBefore = share(g.before, "positive");
  const posAfter = share(g.after, "positive");
  const posCounter = share(g.counter, "positive");
  const removed = rows.length - g.kept.length;
  const text = S.findings({
    total: rows.length, removed, kept: g.kept.length, main: g.main.length, counter: g.counter.length,
    posMain, negMain, posBefore, posAfter, posCounter,
    ov1: overlap(posMain, negMain), ov2: overlap(posBefore, posAfter), wBefore: words(g.before), wAfter: words(g.after),
  });
  $("st-findings").replaceChildren(...text.map((t) => el("p", t)));
}

// Fill the form at the top of the page with this study, so its commands appear in the Commands card.
function fillPlanner() {
  const set = (id: string, v: string) => { const e = $<HTMLInputElement>(id); if (e) e.value = v; };
  $<HTMLSelectElement>("p-kind").value = "hashtag";
  set("p-value", $<HTMLInputElement>("st-value").value);
  set("p-alias", $<HTMLInputElement>("st-alias").value);
  set("p-counter", $<HTMLInputElement>("st-counter").value);
  set("p-exclude", $<HTMLInputElement>("st-exclude").value);
  set("p-target", S.target);
  set("p-since", "2026-03-01");
  set("p-until", "2026-04-30");
  const on = new Set(["bluesky", "mastodon", "gdelt"]);
  document.querySelectorAll<HTMLInputElement>('input[name="p-platform"]').forEach((c) => (c.checked = on.has(c.value)));
  $<HTMLSelectElement>("p-ethics").value = "exempt";
  $("p-value").dispatchEvent(new Event("input", { bubbles: true }));
  $("st-filled").textContent = S.filled;
}

function hypothesis() {
  const who = $<HTMLSelectElement>("st-who").value;
  const measure = $<HTMLSelectElement>("st-measure").value;
  const compare = $<HTMLSelectElement>("st-compare").value;
  const ci2 = $<HTMLSelectElement>("st-compare").selectedIndex;
  $("st-hyp").textContent = S.hyp(who, measure, compare);
  $("st-null").textContent = S.nul(who, measure, [0, 1, 2][ci2] ?? 0);
}

function ethics() {
  const boxes = [...document.querySelectorAll<HTMLInputElement>("#st-ethics input[type=checkbox]")];
  const done = boxes.filter((b) => b.checked).length;
  $("st-ethics-out").textContent = done === boxes.length
    ? S.allDone
    : S.left(boxes.length - done, boxes.length);
}

export function initStudy() {
  if (!document.getElementById("study")) return;
  $<HTMLInputElement>("st-value").value = sampleQuery.value;
  $<HTMLInputElement>("st-alias").value = sampleQuery.aliases;
  $<HTMLInputElement>("st-counter").value = sampleQuery.counter;
  $<HTMLInputElement>("st-exclude").value = sampleQuery.exclude;
  for (const id of ["st-who", "st-measure", "st-compare"]) $(id).addEventListener("change", hypothesis);
  hypothesis();
  for (const id of ["st-value", "st-alias", "st-counter", "st-exclude"]) $(id).addEventListener("input", () => { analyse(); testPost(); });
  $("st-test").addEventListener("input", testPost);
  document.querySelectorAll<HTMLButtonElement>("[data-st-example]").forEach((b) => b.addEventListener("click", () => {
    $<HTMLInputElement>("st-test").value = b.dataset.stExample!;
    testPost();
  }));
  $("st-fill").addEventListener("click", fillPlanner);
  document.querySelectorAll("#st-ethics input[type=checkbox]").forEach((b) => b.addEventListener("change", ethics));
  ethics();
  $("st-reset").addEventListener("click", () => {
    $<HTMLInputElement>("st-value").value = sampleQuery.value;
    $<HTMLInputElement>("st-alias").value = sampleQuery.aliases;
    $<HTMLInputElement>("st-counter").value = sampleQuery.counter;
    $<HTMLInputElement>("st-exclude").value = sampleQuery.exclude;
    analyse();
  });
  testPost();
  analyse();
}
