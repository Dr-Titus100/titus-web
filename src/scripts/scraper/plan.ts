// The Plan a study tab: turns a short form into the titus-scraper commands for a whole study, a list of
// what to approve and which keys to set, and a plain request to paste into Claude. Nothing is sent anywhere.
import { splitList } from "./query";

const KEYS: Record<string, string[]> = {
  bluesky: ["BSKY_HANDLE", "BSKY_APP_PASSWORD"],
  youtube: ["YOUTUBE_API_KEY"],
  guardian: ["GUARDIAN_API_KEY"],
  nytimes: ["NYT_API_KEY"],
  reddit: ["REDDIT_CLIENT_ID", "REDDIT_CLIENT_SECRET", "REDDIT_USER_AGENT"],
};
const PRESET = ["gdelt", "mastodon", "bluesky"];
const RESTRICTED: Record<string, string> = {
  reddit: "Reddit: research use needs approval through Reddit for Researchers. Set basis to platform and put its reference in approval_ref. Its items stay out of the models and what Claude reads. Reddit starts removing Data API access on 12 January 2027.",
  youtube: "YouTube: set basis to ethics or platform and put the name of whoever approved this use in approval_ref. The tool deletes YouTube items 30 days after collection, and the tone, stance and topic models skip them unless YouTube itself approves the youtube-metrics row.",
  guardian: "The Guardian API: only under a written licence from the Guardian that allows this study. Set basis to licence and name the licence in approval_ref. Its items stay out of the models and what Claude reads. Guardian items are deleted 24 hours after collection.",
  nytimes: "The New York Times API: set basis to ethics or licence and put the name of whoever approved this use in approval_ref. Its terms forbid using the content to train AI, so NYT items stay out of what Claude reads.",
};
const NAMES: Record<string, string> = {
  bluesky: "Bluesky", mastodon: "Mastodon", youtube: "YouTube", reddit: "Reddit",
  gdelt: "GDELT", nytimes: "The New York Times API", guardian: "The Guardian API", news: "world news outlets", blogs: "blogs",
};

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
  const reviewer = $("p-reviewer").value.trim() || "Your Name";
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
  if (!value) notes.push(kind === "user" ? "Type the account to study, such as user@mastodon.social." : `Type the ${kind} to study.`);
  if (!platforms.length) notes.push("Pick at least one source.");
  if (platforms.includes("news") && !countries.length && !sites.length) notes.push("World news needs at least one country or site.");
  if (since && until && since > until) notes.push("The start date is after the end date.");
  if (kind === "user" && !why) notes.push("A study of one account needs a reason it is a public figure, organisation or outlet.");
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
  if (ethics === "pending") li("collect stops until the ethics review is recorded as approved, exempt or not-human-subjects, with a reference. Rerun init with --ethics when the decision arrives.");
  else if (!ethicsRef) li("Add the ethics reference: the board, the number and the date, or who decided and when. Never make one up.");
  if (presets.length) li(`init writes ready-made approvals for ${presets.map((p) => NAMES[p]).join(", ")}, with basis=operator and the conditions that come with them. Each approval ends 365 days after its date_checked.`);
  if (platforms.includes("mastodon")) li("Mastodon: each server has its own row, and --approve mastodon approves the four default servers. Posts count in the figures but stay out of what Claude reads unless you run digest --include-mastodon.");
  for (const p of manual) {
    if (p === "news") continue;
    li(RESTRICTED[p] ?? `${NAMES[p] ?? p}: read its terms and approve its row by hand, with basis=operator for your own reading.`);
  }
  if (platforms.includes("news")) {
    const n = countries.length ? ` for ${countries.join(", ")}` : "";
    li(`World news: init lists the news source and each outlet${n} as rows. Approve the news row and the outlets whose terms you have read. robots.txt is not permission. Headlines-only outlets and outlets whose AI use is unknown stay out of what Claude reads, and the Sources tab marks each one.`);
  }
  for (const p of platforms) if (KEYS[p]) li(`${NAMES[p]} needs ${KEYS[p].join(" and ")}. Without it, the run skips ${NAMES[p]} and says so in access_report.md.`);

  // The plain request for Claude.
  const srcNames = platforms.filter((p) => p !== "news" || !countries.length).map((p) => NAMES[p] ?? p);
  const what = kind === "user" ? `the public account ${value || "ACCOUNT"}` : kind === "topic" ? `the topic "${value || "TOPIC"}"` : `${value || "#HASHTAG"}`;
  const parts = [`Use titus-scraper to study ${what}`];
  if (aliases.length) parts.push(`, including ${aliases.join(", ")}`);
  parts.push(` on ${srcNames.join(", ") || "the default sources"}`);
  if (platforms.includes("news") && countries.length) parts.push(` and the news outlets of ${countries.join(", ")}`);
  if (platforms.includes("news") && sites.length) parts.push(`${countries.length ? " plus" : " and the news sites"} ${sites.join(", ")}`);
  parts.push(` from ${since} to ${until}.`);
  if (counter.length) parts.push(` Keep ${counter.join(", ")} as ${counter.length > 1 ? "counter-tags" : "a counter-tag"} and report ${counter.length > 1 ? "them" : "it"} apart.`);
  if (exclude.length) parts.push(` Drop posts that mention ${exclude.map((x) => `"${x}"`).join(" or ")}, which are false matches.`);
  if (maxPosts) parts.push(` I need about ${maxPosts} posts in total.`);
  if (stance) parts.push(` Measure stance toward ${stance}.`);
  parts.push(ethics === "pending" ? " The ethics review is still pending." : ` The study is ${ethics === "not-human-subjects" ? "not human-subjects research" : ethics}${ethicsRef ? ` (${ethicsRef})` : ""}.`);
  parts.push(` Give me the report as ${(formats.length ? formats : ["pdf"]).map((f) => f.toUpperCase()).join(" and ")}${full ? ", with the full analysis report" : ""}.`);
  $<HTMLElement>("plan-prompt").textContent = parts.join("");
}
