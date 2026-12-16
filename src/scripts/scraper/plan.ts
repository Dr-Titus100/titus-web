// The Plan a study tab: turns a short form into the titus-scraper commands for a whole study, a list of
// what to approve and which keys to set, and a plain request to paste into Claude. Nothing is sent anywhere.
import { splitList } from "./query";
import { msgs } from "../../i18n/scraper/msgs";

const KEYS: Record<string, string[]> = {
  bluesky: ["BSKY_HANDLE", "BSKY_APP_PASSWORD"],
  youtube: ["YOUTUBE_API_KEY"],
  guardian: ["GUARDIAN_API_KEY"],
  nytimes: ["NYT_API_KEY"],
  reddit: ["REDDIT_CLIENT_ID", "REDDIT_CLIENT_SECRET", "REDDIT_USER_AGENT"],
};
const PRESET = ["gdelt", "mastodon", "bluesky"];
const m = msgs();
const NAMES = m.plan.names;
const cap = (t: string) => (m.lang === "en" ? t : t.charAt(0).toUpperCase() + t.slice(1));

const $ = <T extends HTMLElement = HTMLInputElement>(id: string) => document.getElementById(id) as T;
// Quote a value for bash when it needs it.
const sh = (v: string) => (/^[A-Za-z0-9_@.,:/+=-]+$/.test(v) ? v : `'${v.replace(/'/g, `'\\''`)}'`);
const slug = (v: string) => v.replace(/^[#@]/, "").split(/[,\s]+/)[0].replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "study";

function iso(d: Date) { return d.toISOString().slice(0, 10); }

export function initPlan() {
  const form = document.getElementById("plan");
  if (!form) return;
  const today = new Date();
  const start = new Date(today); start.setUTCMonth(start.getUTCMonth() - 6);
  if (!$("p-since").value) $("p-since").value = iso(start);
  if (!$("p-until").value) $("p-until").value = iso(today);
  form.addEventListener("input", build);
  form.addEventListener("change", build);
  build();
}

function build() {
  const kind = $<HTMLSelectElement>("p-kind").value;
  const value = $("p-value").value.trim();
  const aliases = splitList($("p-alias").value);
  const counter = splitList($("p-counter").value);
  const exclude = splitList($("p-exclude").value);
  const since = $("p-since").value, until = $("p-until").value;
  const platforms = [...document.querySelectorAll<HTMLInputElement>('input[name="p-platform"]:checked')].map((c) => c.value);
  const countries = [...$<HTMLSelectElement>("p-country").selectedOptions].map((o) => o.value);
  const sites = splitList($("p-sites").value);
  const maxPosts = $("p-max").value.trim();
  const reviewer = $("p-reviewer").value.trim() || m.plan.reviewer;
  const ethics = $<HTMLSelectElement>("p-ethics").value;
  const ethicsRef = $("p-ethics-ref").value.trim();
  const formats = [...document.querySelectorAll<HTMLInputElement>('input[name="p-format"]:checked')].map((c) => c.value);
  const full = $("p-full").checked;
  const why = $("p-why").value.trim();
  const target = $("p-target").value.trim();
  $("p-why-field").hidden = kind !== "user";
  $("p-news-field").hidden = !platforms.includes("news");

  const out = $<HTMLElement>("plan-commands");
  const warn = $<HTMLElement>("plan-warn");
  const notes: string[] = [];
  if (!value) notes.push(kind === "user" ? m.plan.typeUser : m.plan.typeKind(m.plan.kinds[kind] ?? kind));
  if (!platforms.length) notes.push(m.plan.pickSource);
  if (platforms.includes("news") && !countries.length && !sites.length) notes.push(m.plan.newsNeeds);
  if (since && until && since > until) notes.push(m.plan.dates);
  if (kind === "user" && !why) notes.push(m.plan.why);
  warn.textContent = notes.join(" ");
  warn.hidden = !notes.length;

  const folder = `runs/${slug(value || "study")}`;
  const Q = [`--type ${kind}`, `--value ${sh(value || "VALUE")}`, ...aliases.map((a) => `--alias ${sh(a)}`), ...counter.map((c) => `--counter ${sh(c)}`), ...exclude.map((x) => `--exclude ${sh(x)}`)];
  const P = [`--platforms ${platforms.join(",") || "SOURCES"}`, ...(platforms.includes("news") ? [...countries.map((c) => `--country ${sh(c)}`), ...sites.map((s) => `--site ${sh(s)}`)] : [])];
  const W = [`--since ${since}`, `--until ${until}`];
  const presets = PRESET.filter((p) => platforms.includes(p));
  const stance = target;

  const L: string[] = [];
  L.push(`export TITUS_SCRAPER_CONTACT="you@example.org"   # an address sites can reach you at`);
  const keys = platforms.flatMap((p) => KEYS[p] ?? []);
  if (keys.length) L.push(`# set the keys for the sources that need one: ${keys.join(", ")}`);
  L.push(`S=skills/titus-scraper/scripts/titus_scraper.py`);
  L.push(`Q=(${Q.join(" ")})`);
  L.push(`P=(${P.join(" ")})`);
  L.push(`W=(${W.join(" ")})`);
  L.push("");
  const init = [`python "$S" init "\${Q[@]}" "\${P[@]}" "\${W[@]}"`];
  if (presets.length) init.push(`--approve ${presets.join(",")} --reviewer ${sh(reviewer)}`);
  init.push(`--ethics ${ethics}`);
  if (ethicsRef) init.push(`--ethics-ref ${sh(ethicsRef)}`);
  init.push(`--data ${folder}`);
  L.push(init.join(" "));
  const manual = platforms.filter((p) => !PRESET.includes(p));
  if (manual.length || (platforms.includes("news") && (countries.length || sites.length))) {
    L.push(`# read the terms of each source below, then set decision=approve, basis, reviewer and date_checked on its row in ${folder}/sources.csv`);
  }
  L.push(`python "$S" check`);
  const collect = `python "$S" collect "\${Q[@]}" "\${P[@]}" "\${W[@]}"${maxPosts ? ` --max-posts ${maxPosts.replace(/\D/g, "")}` : ""}${kind === "user" ? ` --public-figure ${sh(why || "WHY")}` : ""} --data ${folder}`;
  L.push(`${collect} --dry-run   # lists what would run and the hosts it would contact`);
  L.push(`python "$S" policy-audit --data ${folder}   # each approval, when it ends and its hosts, without sending a request`);
  L.push(collect);
  L.push(`python "$S" audit "\${Q[@]}" "\${W[@]}" --data ${folder}`);
  L.push(`python "$S" analyze "\${Q[@]}" "\${W[@]}"${stance ? ` --stance-target ${sh(stance)}` : ""} --data ${folder}`);
  L.push(`python "$S" digest --data ${folder}`);
  L.push(`# if digest prints HELD BACK, decide with Claude whether to go ahead, read those outlets' terms first or add --include-unknown-ai`);
  L.push(`# write ${folder}/outputs/blog.md from the reading packet, audit.md and summary.json (Claude does this for you)`);
  L.push(`python "$S" recheck --data ${folder}`);
  L.push(`python "$S" report --data ${folder} --blog ${folder}/outputs/blog.md${formats.length && !(formats.length === 1 && formats[0] === "pdf") ? ` --format ${formats.join(",")}` : ""}${full ? " --full" : ""}`);
  L.push(`python "$S" export --data ${folder}`);
  out.textContent = L.join("\n");

  // What to approve and which keys to set.
  const todo = $<HTMLElement>("plan-todo");
  todo.replaceChildren();
  const li = (t: string) => { const e = document.createElement("li"); e.textContent = t; todo.append(e); };
  if (ethics === "pending") li(m.plan.pending);
  else if (!ethicsRef) li(m.plan.addRef);
  if (presets.length) li(m.plan.presets(presets.map((p) => NAMES[p])));
  if (platforms.includes("mastodon")) li(m.plan.mastodon);
  for (const p of manual) {
    if (p === "news") continue;
    li(m.plan.restricted[p] ?? m.plan.manual(cap(NAMES[p] ?? p)));
  }
  if (platforms.includes("news")) li(m.plan.news(countries));
  for (const p of platforms) if (KEYS[p]) li(m.plan.keys(cap(NAMES[p]), KEYS[p]));

  // The plain request for Claude.
  const srcNames = platforms.filter((p) => p !== "news" || !countries.length).map((p) => NAMES[p] ?? p);
  const news = platforms.includes("news");
  const ask = m.plan.ask({ kind, value, aliases, sources: srcNames, countries: news ? countries : [], sites: news ? sites : [], since, until, counter, exclude, maxPosts, stance, ethics, ethicsRef, formats, full });
  $<HTMLElement>("plan-prompt").textContent = ask;
}
