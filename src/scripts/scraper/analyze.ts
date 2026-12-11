// The lexical part of titus-scraper's analysis, ported from titus_scraper.py (v2.5.1, unchanged since v2.4.0) for the Try it tab:
// the tokens, the word counts, the hashtags, the directed word-flow network, Wilson intervals and the
// time bins the volume chart uses. Everything runs in the browser.
import STOP from "../../data/scraper/stopwords.json";

const EXTRA = ["http", "user", "amp", "rt", "just", "like", "get", "got", "im", "dont", "it's", "i'm", "don't", "alt",
  "https", "www", "com", "org", "net", "html", "htm", "php", "utm", "amp;", "href"];
const BASE_STOP = new Set<string>([...STOP, ...EXTRA]);
const TOKEN = /#?[a-z][a-z'\-]{1,}/g;

export function tokens(text: string, qwords: Set<string>): string[] {
  const out: string[] = [];
  for (const t of (text || "").toLowerCase().match(TOKEN) ?? []) {
    const w = t.replace(/^#+/, "");
    if (w.length > 2 && !BASE_STOP.has(w) && !qwords.has(w)) out.push(t);
  }
  return out;
}

// Words, counted as the number of posts that use each one (the top_terms figure).
export function topTerms(texts: string[], qwords: Set<string>, n = 25): [string, number][] {
  const c = new Map<string, number>();
  for (const t of texts) for (const w of new Set(tokens(t, qwords).filter((w) => !w.startsWith("#")))) c.set(w, (c.get(w) ?? 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
}

export function topHashtags(texts: string[], n = 20): [string, number][] {
  const c = new Map<string, number>();
  for (const t of texts) {
    const tags = new Set((t.toLowerCase().match(/(?<![\w#])#[a-z0-9_]{2,}/g) ?? []));
    for (const h of tags) c.set(h, (c.get(h) ?? 0) + 1);
  }
  return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
}

export interface Flow { from: string; to: string; count: number; reverse: number }

// An arrow A to B counts how often B follows A within `window` words, stop words removed.
export function wordFlows(texts: string[], qwords: Set<string>, opts = { window: 3, minCount: 2, topNodes: 40, topEdges: 40 }): { nodes: Map<string, number>; flows: Flow[] } {
  const seqs = texts.map((t) => tokens(t, qwords).filter((w) => !w.startsWith("#")));
  const freq = new Map<string, number>();
  for (const s of seqs) for (const w of s) freq.set(w, (freq.get(w) ?? 0) + 1);
  const keep = new Set([...freq].sort((a, b) => b[1] - a[1]).slice(0, opts.topNodes).map(([w]) => w));
  const edges = new Map<string, number>();
  for (const s of seqs) {
    s.forEach((a, i) => {
      if (!keep.has(a)) return;
      for (const b of s.slice(i + 1, i + 1 + opts.window)) if (keep.has(b) && b !== a) edges.set(`${a}\u0000${b}`, (edges.get(`${a}\u0000${b}`) ?? 0) + 1);
    });
  }
  const flows = [...edges].filter(([, c]) => c >= opts.minCount).sort((x, y) => y[1] - x[1]).slice(0, opts.topEdges)
    .map(([k, c]) => { const [from, to] = k.split("\u0000"); return { from, to, count: c, reverse: edges.get(`${to}\u0000${from}`) ?? 0 }; });
  const nodes = new Map<string, number>();
  for (const f of flows) { nodes.set(f.from, freq.get(f.from)!); nodes.set(f.to, freq.get(f.to)!); }
  return { nodes, flows };
}

// A share with its 95% Wilson interval.
export function wilson(k: number, n: number, z = 1.96): [number, number, number] {
  if (!n) return [NaN, NaN, NaN];
  const p = k / n, den = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / den;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
  return [p, Math.max(0, centre - half), Math.min(1, centre + half)];
}

// The same bins as the tool's time charts: by day under three weeks, by week up to about six months, by month beyond.
export type Bin = "day" | "week" | "month";
export function chooseBin(first: Date, last: Date): Bin {
  const days = (last.getTime() - first.getTime()) / 86400000;
  return days < 21 ? "day" : days <= 186 ? "week" : "month";
}
export function binKey(d: Date, bin: Bin): string {
  const y = d.getUTCFullYear(), m = d.getUTCMonth();
  if (bin === "month") return `${y}-${String(m + 1).padStart(2, "0")}`;
  const day = new Date(Date.UTC(y, m, d.getUTCDate()));
  if (bin === "week") day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}
export function binSeries(dates: Date[], bin: Bin): string[] {
  const keys: string[] = [];
  if (!dates.length) return keys;
  const first = new Date(Math.min(...dates.map((d) => d.getTime())));
  const last = new Date(Math.max(...dates.map((d) => d.getTime())));
  const cur = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), bin === "month" ? 1 : first.getUTCDate()));
  while (cur <= last && keys.length < 500) {
    const k = binKey(cur, bin);
    if (keys[keys.length - 1] !== k) keys.push(k);
    if (bin === "month") cur.setUTCMonth(cur.getUTCMonth() + 1); else cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return keys;
}

// A small CSV reader: quoted fields, doubled quotes, commas or tabs, and line breaks inside quotes.
export function parseCSV(text: string): string[][] {
  const delim = (text.split("\n", 1)[0].match(/\t/g)?.length ?? 0) > (text.split("\n", 1)[0].match(/,/g)?.length ?? 0) ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"' && field === "") q = true;
    else if (c === delim) { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((x) => x !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((x) => x !== "")) rows.push(row);
  return rows;
}

export const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
