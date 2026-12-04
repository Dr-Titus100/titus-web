// The Try it tab: the titus-scraper query dictionary, cleaning and lexical analysis on posts the visitor
// pastes or uploads. Everything runs in this page. Nothing is sent anywhere, and nothing is stored.
import { initTabs } from "../tabs";
import { Query, splitList, type MatchType } from "./query";
import { tokens, topTerms, topHashtags, wordFlows, wilson, chooseBin, binKey, binSeries, parseCSV, csvCell, type Flow } from "./analyze";
import { parseLexicon, compound, label, type Lexicon } from "./vader";
import { samplePosts, sampleQuery } from "../../data/scraper/sample";

interface Post { text: string; date: Date | null; platform: string; copies: number; type: MatchType; rule: string; score: number; tone: string }

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const SVG = "http://www.w3.org/2000/svg";
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text?: string) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
};
const sv = (tag: string, attrs: Record<string, string | number> = {}, text?: string) => {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
};
const pct = (x: number) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : "n/a");
const fmt = (n: number) => n.toLocaleString("en-US");

let lexicon: Promise<Lexicon> | null = null;
const loadLexicon = () => (lexicon ??= import("../../data/scraper/vader-lexicon.txt?raw").then((m) => parseLexicon(m.default)));

let source: "paste" | "csv" = "paste";
let csvRows: string[][] = [];
let lastPosts: Post[] = [];

export function initTry() {
  const root = document.getElementById("try");
  if (!root) return;

  initTabs($("src-tabs"), (tab) => {
    source = tab.dataset.src as "paste" | "csv";
    $("src-paste").hidden = source !== "paste";
    $("src-csv").hidden = source !== "csv";
  });

  $("load-sample").addEventListener("click", () => {
    $<HTMLTextAreaElement>("posts").value = samplePosts.map((p) => p.join("\t")).join("\n");
    $<HTMLSelectElement>("q-kind").value = sampleQuery.kind;
    $<HTMLInputElement>("q-value").value = sampleQuery.value;
    $<HTMLInputElement>("q-alias").value = sampleQuery.aliases;
    $<HTMLInputElement>("q-counter").value = sampleQuery.counter;
    $<HTMLInputElement>("q-exclude").value = sampleQuery.exclude;
    const pasteTab = document.querySelector<HTMLButtonElement>('#src-tabs [data-src="paste"]')!;
    pasteTab.click();
    run();
  });

  $<HTMLInputElement>("file").addEventListener("change", async (ev) => {
    const f = (ev.target as HTMLInputElement).files?.[0];
    const status = $("file-status");
    csvRows = [];
    $("csv-cols").hidden = true;
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) { status.textContent = "That file is over 25 MB. Try a smaller sample."; return; }
    const rows = parseCSV(await f.text());
    if (rows.length < 2) { status.textContent = "The file needs a header row and at least one post."; return; }
    csvRows = rows;
    const head = rows[0].map((h, i) => h.trim() || `Column ${i + 1}`);
    const guess = (re: RegExp) => head.findIndex((h) => re.test(h.toLowerCase()));
    const fill = (id: string, optional: boolean, pick: number) => {
      const s = $<HTMLSelectElement>(id);
      s.replaceChildren();
      if (optional) s.append(el("option", { value: "-1" }, "None"));
      head.forEach((h, i) => s.append(el("option", { value: String(i) }, h)));
      s.value = String(pick);
    };
    const textCol = guess(/^(text|text_clean|content|body|post|message|title)$/);
    fill("col-text", false, textCol >= 0 ? textCol : 0);
    fill("col-date", true, guess(/^(created_at|date|time|timestamp|published)/));
    fill("col-platform", true, guess(/^(platform|source|site|outlet)$/));
    $("csv-cols").hidden = false;
    status.textContent = `Read ${fmt(rows.length - 1)} rows and ${head.length} columns from ${f.name}. Nothing left your computer.`;
  });

  $("run").addEventListener("click", run);
  $("download").addEventListener("click", downloadCSV);
}

function readPosts(): { text: string; date: Date | null; platform: string }[] {
  const parseDate = (s: string) => {
    const d = new Date(s.trim());
    return s.trim() && !Number.isNaN(d.getTime()) ? d : null;
  };
  if (source === "csv") {
    const t = +$<HTMLSelectElement>("col-text").value, d = +$<HTMLSelectElement>("col-date").value, p = +$<HTMLSelectElement>("col-platform").value;
    return csvRows.slice(1).map((r) => ({ text: r[t] ?? "", date: d >= 0 ? parseDate(r[d] ?? "") : null, platform: p >= 0 ? (r[p] ?? "").trim().toLowerCase() || "unknown" : "all" }));
  }
  return $<HTMLTextAreaElement>("posts").value.split("\n").map((line) => {
    const parts = line.split("\t");
    if (parts.length >= 3) return { text: parts.slice(2).join(" "), date: parseDate(parts[0]), platform: parts[1].trim().toLowerCase() || "all" };
    if (parts.length === 2) return { text: parts[1], date: parseDate(parts[0]), platform: "all" };
    const m = line.match(/^(\d{4}-\d{2}-\d{2})\s+(.*)$/);
    return m ? { text: m[2], date: parseDate(m[1]), platform: "all" } : { text: line, date: null, platform: "all" };
  }).filter((p) => p.text.trim());
}

async function run() {
  const status = $("run-status");
  const raw = readPosts();
  const value = $<HTMLInputElement>("q-value").value.trim();
  if (!raw.length) { status.textContent = source === "csv" ? "Choose a CSV file first." : "Paste some posts first, or load the sample posts."; return; }
  if (!value) { status.textContent = "Type the hashtag or topic to look for."; $("q-value").focus(); return; }
  status.textContent = "Reading the posts...";
  const q = new Query({
    kind: $<HTMLSelectElement>("q-kind").value as "hashtag" | "topic",
    value,
    aliases: splitList($<HTMLInputElement>("q-alias").value),
    counter: splitList($<HTMLInputElement>("q-counter").value),
    exclude: splitList($<HTMLInputElement>("q-exclude").value),
  });
  const lex = await loadLexicon();

  // Exact duplicates (the same words, ignoring case and spacing) merge into one post with a copies count.
  const seen = new Map<string, Post>();
  for (const r of raw) {
    const key = `${r.platform}\u0000${r.text.toLowerCase().replace(/\s+/g, " ").trim()}`;
    const prev = seen.get(key);
    if (prev) { prev.copies++; continue; }
    const m = q.match(r.text);
    const score = m.type ? compound(lex, r.text) : 0;
    seen.set(key, { ...r, copies: 1, type: m.type, rule: m.rule, score, tone: m.type ? label(score) : "" });
  }
  const posts = [...seen.values()];
  const kept = posts.filter((p) => p.type);
  lastPosts = posts;
  const qwords = q.stopwords();

  render(q, raw.length, posts, kept, qwords);
  status.textContent = kept.length ? `Done. ${fmt(kept.length)} of ${fmt(posts.length)} posts match the query.` : "No post matches the query. Check the spelling, or add an alias.";
  $("results").hidden = false;
}

function render(q: Query, read: number, posts: Post[], kept: Post[], qwords: Set<string>) {
  const by = (t: MatchType) => posts.filter((p) => p.type === t).length;
  const excluded = posts.filter((p) => !p.type && q.q.exclude.some((x) => p.text.toLowerCase().includes(x.toLowerCase()))).length;
  // Summary
  const stats: [string, string][] = [
    ["Posts read", fmt(read)],
    ["Exact duplicates merged", fmt(read - posts.length)],
    ["Matched by hashtag", fmt(by("hashtag"))],
    ["Matched by phrase", fmt(by("phrase"))],
    ["Counter-tag matches", fmt(by("counter"))],
    ["False matches removed", fmt(excluded)],
    ["Off topic", fmt(posts.length - kept.length - excluded)],
  ];
  $("r-summary").replaceChildren(...stats.map(([k, v]) => {
    const d = el("div", { class: "stat" });
    d.append(el("span", { class: "stat-n" }, v), el("span", { class: "stat-k" }, k));
    return d;
  }));

  // Query dictionary
  $("r-dict").replaceChildren(...q.variants().map((v) => {
    const tr = el("tr");
    tr.append(el("td", {}, v.variant), el("td", {}, v.type), el("td", {}, v.role));
    return tr;
  }));

  const show = (id: string, on: boolean) => { $(id).hidden = !on; };
  show("r-analysis", kept.length > 0);
  if (!kept.length) return;
  const texts = kept.map((p) => p.text);

  renderSentiment(kept);
  renderTime(kept);
  renderBars("r-terms", topTerms(texts, qwords, 20), kept.length, "posts");
  const tags = topHashtags(texts, 15);
  renderBars("r-tags", tags, kept.length, "posts");
  $("r-tags-empty").hidden = tags.length > 0;
  renderCloud(topTerms(texts, qwords, 60));
  renderNetwork(wordFlows(texts, qwords, { window: 3, minCount: kept.length >= 200 ? 3 : 2, topNodes: 40, topEdges: 30 }));
  renderPosts(posts);
}

function renderSentiment(kept: Post[]) {
  const groups = new Map<string, Post[]>();
  groups.set("All matched posts", kept);
  const plats = [...new Set(kept.map((p) => p.platform))];
  if (plats.length > 1 || plats[0] !== "all") for (const pl of plats.sort()) groups.set(pl, kept.filter((p) => p.platform === pl));
  const counter = kept.filter((p) => p.type === "counter");
  if (counter.length && counter.length < kept.length) {
    groups.set("Main matches only", kept.filter((p) => p.type !== "counter"));
    groups.set("Counter-tag matches only", counter);
  }
  const body = $("r-sent");
  body.replaceChildren();
  for (const [name, ps] of groups) {
    const n = ps.length;
    const tr = el("tr");
    tr.append(el("th", { scope: "row" }, name), el("td", { class: "num" }, fmt(n)));
    const shares: number[] = [];
    for (const t of ["negative", "neutral", "positive"]) {
      const [p, lo, hi] = wilson(ps.filter((x) => x.tone === t).length, n);
      shares.push(p);
      tr.append(el("td", { class: "num" }, `${pct(p)} (${pct(lo)} to ${pct(hi)})`));
    }
    const bar = el("td", { class: "tone-cell" });
    const wrap = el("div", { class: "tone-bar", role: "img", "aria-label": `${pct(shares[0])} negative, ${pct(shares[1])} neutral, ${pct(shares[2])} positive` });
    ["neg", "neu", "pos"].forEach((c, i) => wrap.append(el("span", { class: c, style: `width:${(shares[i] * 100).toFixed(1)}%` })));
    bar.append(wrap);
    tr.append(bar);
    body.append(tr);
  }
  $("r-sent-note").textContent = kept.length < 100
    ? `With ${fmt(kept.length)} posts the intervals are wide. A share is only clearly different from another when their intervals don't overlap.`
    : "A share is only clearly different from another when their intervals don't overlap.";
}

function renderTime(kept: Post[]) {
  const dated = kept.filter((p) => p.date);
  $("r-time").hidden = dated.length < 2;
  $("r-time-empty").hidden = dated.length >= 2;
  if (dated.length < 2) return;
  const dates = dated.map((p) => p.date!);
  const bin = chooseBin(new Date(Math.min(...dates.map(Number))), new Date(Math.max(...dates.map(Number))));
  const keys = binSeries(dates, bin);
  const count = new Map(keys.map((k) => [k, 0]));
  const sum = new Map(keys.map((k) => [k, 0]));
  for (const p of dated) {
    const k = binKey(p.date!, bin);
    count.set(k, (count.get(k) ?? 0) + p.copies);
    sum.set(k, (sum.get(k) ?? 0) + p.score);
  }
  const uniq = new Map(keys.map((k) => [k, 0]));
  for (const p of dated) { const k = binKey(p.date!, bin); uniq.set(k, (uniq.get(k) ?? 0) + 1); }
  $("r-time-bin").textContent = `Posts per ${bin}, counting duplicates, and mean tone per ${bin} (VADER compound score, from -1 to 1).`;
  const W = 720, H = 220, L = 44, R = 12, T = 12, B = 40;
  const max = Math.max(...count.values(), 1);
  const bw = (W - L - R) / keys.length;
  const vol = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Posts per ${bin}. The busiest ${bin} began ${[...count].sort((a, b) => b[1] - a[1])[0][0]} with ${max} posts.`, class: "chart" });
  for (const f of [0, 0.5, 1]) {
    const y = T + (H - T - B) * (1 - f);
    vol.append(sv("line", { x1: L, x2: W - R, y1: y, y2: y, class: "grid-line" }), sv("text", { x: L - 6, y: y + 4, "text-anchor": "end", class: "axis" }, String(Math.round(max * f))));
  }
  const every = Math.ceil(keys.length / 8);
  keys.forEach((k, i) => {
    const c = count.get(k)!;
    const h = ((H - T - B) * c) / max;
    const r = sv("rect", { x: L + i * bw + bw * 0.12, y: H - B - h, width: Math.max(1, bw * 0.76), height: h, rx: 2, class: "bar" });
    r.append(sv("title", {}, `${k}: ${c} posts`));
    vol.append(r);
    if (i % every === 0) vol.append(sv("text", { x: L + i * bw + bw / 2, y: H - B + 18, "text-anchor": "middle", class: "axis" }, k.slice(bin === "month" ? 0 : 5)));
  });
  const tone = sv("svg", { viewBox: `0 0 ${W} 180`, role: "img", "aria-label": `Mean tone per ${bin}`, class: "chart" });
  const TH = 180, ty = (v: number) => T + ((TH - T - B) * (1 - v)) / 2;
  for (const v of [-1, 0, 1]) tone.append(sv("line", { x1: L, x2: W - R, y1: ty(v), y2: ty(v), class: v === 0 ? "zero-line" : "grid-line" }), sv("text", { x: L - 6, y: ty(v) + 4, "text-anchor": "end", class: "axis" }, String(v)));
  const pts = keys.map((k, i) => [L + i * bw + bw / 2, uniq.get(k) ? sum.get(k)! / uniq.get(k)! : NaN] as [number, number]).filter(([, v]) => Number.isFinite(v));
  tone.append(sv("polyline", { points: pts.map(([x, v]) => `${x.toFixed(1)},${ty(v).toFixed(1)}`).join(" "), class: "tone-line" }));
  for (const [x, v] of pts) { const c = sv("circle", { cx: x, cy: ty(v), r: 3.5, class: "tone-dot" }); c.append(sv("title", {}, v.toFixed(2))); tone.append(c); }
  keys.forEach((k, i) => { if (i % every === 0) tone.append(sv("text", { x: L + i * bw + bw / 2, y: TH - B + 18, "text-anchor": "middle", class: "axis" }, k.slice(bin === "month" ? 0 : 5))); });
  $("r-volume").replaceChildren(vol);
  $("r-tone-time").replaceChildren(tone);
}

function renderBars(id: string, rows: [string, number][], n: number, unit: string) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  $(id).replaceChildren(...rows.map(([w, c]) => {
    const li = el("li");
    const bar = el("span", { class: "hbar", style: `width:${((c / max) * 100).toFixed(1)}%` });
    li.append(el("span", { class: "hword" }, w), el("span", { class: "htrack" }), el("span", { class: "hnum" }, `${c} ${unit} (${pct(c / n)})`));
    li.querySelector(".htrack")!.append(bar);
    return li;
  }));
}

function renderCloud(words: [string, number][]) {
  const W = 800, H = 420, cx = W / 2, cy = H / 2;
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Word cloud of the ${words.length} most used words. The largest is ${words[0]?.[0] ?? "none"}.`, class: "chart cloud" });
  if (!words.length) { $("r-cloud").replaceChildren(svg); return; }
  const max = words[0][1], min = words[words.length - 1][1];
  const placed: [number, number, number, number][] = [];
  const hit = (b: [number, number, number, number]) => placed.some((p) => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1]);
  words.forEach(([w, c], i) => {
    const size = 14 + (max === min ? 0.5 : (c - min) / (max - min)) * 46;
    const bw = w.length * size * 0.56 + 6, bh = size * 1.02;
    for (let t = 0; t < 2400; t++) {
      const a = t * 0.11, r = t * 0.34;
      const x = cx + r * Math.cos(a) * 1.6, y = cy + r * Math.sin(a) * 0.85;
      const box: [number, number, number, number] = [x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2];
      if (box[0] < 4 || box[2] > W - 4 || box[1] < 4 || box[3] > H - 4) continue;
      // keep the cloud oval
      if (((x - cx) / (W / 2)) ** 2 + ((y - cy) / (H / 2)) ** 2 > 1.05) continue;
      if (hit(box)) continue;
      placed.push(box);
      const tx = sv("text", { x: x.toFixed(1), y: (y + size * 0.35).toFixed(1), "text-anchor": "middle", "font-size": size.toFixed(1), class: `cw c${i % 5}` }, w);
      tx.append(sv("title", {}, `${w}: ${c} posts`));
      svg.append(tx);
      break;
    }
  });
  $("r-cloud").replaceChildren(svg);
}

function renderNetwork({ nodes, flows }: { nodes: Map<string, number>; flows: Flow[] }) {
  $("r-net-empty").hidden = flows.length > 0;
  $("r-network").hidden = flows.length === 0;
  $("r-flows-wrap").hidden = flows.length === 0;
  if (!flows.length) return;
  const W = 800, H = 520;
  const names = [...nodes.keys()];
  // A small force layout: linked words pull together, all words push apart. Seeded on a circle so it is the same each run.
  const pos = names.map((_, i) => ({ x: W / 2 + 220 * Math.cos((2 * Math.PI * i) / names.length), y: H / 2 + 180 * Math.sin((2 * Math.PI * i) / names.length), dx: 0, dy: 0 }));
  const idx = new Map(names.map((n, i) => [n, i]));
  const k = Math.sqrt((W * H) / Math.max(names.length, 1)) * 0.45;
  for (let it = 0, temp = 40; it < 400; it++, temp = Math.max(1, temp * 0.985)) {
    for (const p of pos) { p.dx = 0; p.dy = 0; }
    for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
      const dx = pos[i].x - pos[j].x, dy = pos[i].y - pos[j].y, d = Math.max(Math.hypot(dx, dy), 0.01), f = (k * k) / d;
      pos[i].dx += (dx / d) * f; pos[i].dy += (dy / d) * f; pos[j].dx -= (dx / d) * f; pos[j].dy -= (dy / d) * f;
    }
    for (const fl of flows) {
      const a = pos[idx.get(fl.from)!], b = pos[idx.get(fl.to)!];
      const dx = a.x - b.x, dy = a.y - b.y, d = Math.max(Math.hypot(dx, dy), 0.01), f = (d * d) / k;
      a.dx -= (dx / d) * f; a.dy -= (dy / d) * f; b.dx += (dx / d) * f; b.dy += (dy / d) * f;
    }
    // Gravity toward the middle keeps separate groups of words close together.
    for (const p of pos) {
      p.dx += (W / 2 - p.x) * 0.6; p.dy += (H / 2 - p.y) * 0.6;
      const d = Math.max(Math.hypot(p.dx, p.dy), 0.01);
      p.x += (p.dx / d) * Math.min(d, temp);
      p.y += (p.dy / d) * Math.min(d, temp);
    }
  }
  // Scale the layout to fill the drawing, with room for the labels.
  const xs = pos.map((p) => p.x), ys = pos.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sc = Math.min((W - 160) / Math.max(x1 - x0, 1), (H - 90) / Math.max(y1 - y0, 1));
  for (const p of pos) {
    p.x = W / 2 + (p.x - (x0 + x1) / 2) * sc;
    p.y = H / 2 + 10 + (p.y - (y0 + y1) / 2) * sc;
  }
  const maxC = Math.max(...flows.map((f) => f.count)), maxN = Math.max(...nodes.values());
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Word network with ${names.length} words and ${flows.length} arrows. The strongest arrow runs from ${flows[0].from} to ${flows[0].to}.`, class: "chart net" });
  const defs = sv("defs");
  const marker = sv("marker", { id: "arrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 9, markerHeight: 9, markerUnits: "userSpaceOnUse", orient: "auto-start-reverse" });
  marker.append(sv("path", { d: "M0,0 L10,5 L0,10 z", class: "arrow-head" }));
  defs.append(marker);
  svg.append(defs);
  const radius = (w: string) => 6 + 14 * Math.sqrt(nodes.get(w)! / maxN);
  for (const f of flows) {
    const a = pos[idx.get(f.from)!], b = pos[idx.get(f.to)!];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.max(Math.hypot(dx, dy), 1);
    // Curve each arrow a little so A to B and B to A don't sit on top of each other.
    const mx = (a.x + b.x) / 2 - (dy / d) * 18, my = (a.y + b.y) / 2 + (dx / d) * 18;
    const rb = radius(f.to) + 3, ra = radius(f.from);
    const ex = b.x - ((b.x - mx) / Math.hypot(b.x - mx, b.y - my)) * rb, ey = b.y - ((b.y - my) / Math.hypot(b.x - mx, b.y - my)) * rb;
    const sx = a.x + ((mx - a.x) / Math.hypot(mx - a.x, my - a.y)) * ra, sy = a.y + ((my - a.y) / Math.hypot(mx - a.x, my - a.y)) * ra;
    const path = sv("path", { d: `M${sx.toFixed(1)},${sy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`, class: "edge", "stroke-width": (1 + 4 * (f.count / maxC)).toFixed(2), "marker-end": "url(#arrow)" });
    path.append(sv("title", {}, `${f.from} then ${f.to}: ${f.count} times`));
    svg.append(path);
  }
  names.forEach((n, i) => {
    const g = sv("g");
    g.append(sv("circle", { cx: pos[i].x.toFixed(1), cy: pos[i].y.toFixed(1), r: radius(n).toFixed(1), class: "node" }));
    g.append(sv("text", { x: pos[i].x.toFixed(1), y: (pos[i].y - radius(n) - 5).toFixed(1), "text-anchor": "middle", class: "node-label" }, n));
    svg.append(g);
  });
  $("r-network").replaceChildren(svg);
  $("r-flows").replaceChildren(...flows.slice(0, 10).map((f) => {
    const tr = el("tr");
    tr.append(el("td", {}, `${f.from}, then ${f.to}`), el("td", { class: "num" }, fmt(f.count)), el("td", { class: "num" }, fmt(f.reverse)));
    return tr;
  }));
}

function renderPosts(posts: Post[]) {
  const order: Record<string, number> = { hashtag: 0, phrase: 1, counter: 2, "": 3 };
  const rows = [...posts].sort((a, b) => order[a.type] - order[b.type]).slice(0, 60);
  $("r-posts").replaceChildren(...rows.map((p) => {
    const tr = el("tr");
    tr.append(
      el("td", {}, p.text.length > 220 ? `${p.text.slice(0, 220)}...` : p.text),
      el("td", {}, p.type ? `${p.type} (${p.rule})` : "off topic"),
      el("td", {}, p.tone ? `${p.tone} (${p.score.toFixed(2)})` : ""),
      el("td", { class: "num" }, String(p.copies)),
    );
    return tr;
  }));
  $("r-posts-note").textContent = posts.length > 60 ? `The first 60 of ${fmt(posts.length)} posts, matches first. The download has them all.` : "";
}

function downloadCSV() {
  const head = ["text", "date", "platform", "copies", "match_type", "match_rule", "sentiment", "compound"];
  const lines = [head.join(",")].concat(lastPosts.map((p) => [p.text, p.date ? p.date.toISOString() : "", p.platform, p.copies, p.type || "off topic", p.rule, p.tone, p.type ? p.score.toFixed(4) : ""].map(csvCell).join(",")));
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  const a = el("a", { href: url, download: "titus-scraper-try-it.csv" });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
