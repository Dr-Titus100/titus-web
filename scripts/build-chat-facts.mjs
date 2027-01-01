// Writes the chatbot's fact sheet, dist/_chat/facts.txt, from the English pages of the built site, so the
// chatbot answers from what the site says today. The build runs it after `astro build`. The Worker reads the
// file through its ASSETS binding (see worker/chat/claude.js) and sends it to Claude as the cached part of
// the prompt. Everything in it is already public on the site.
//
// Run it on its own with: node scripts/build-chat-facts.mjs
import fs from "node:fs";
import path from "node:path";

const DIST = "dist";
const OUT = path.join(DIST, "_chat", "facts.txt");

// The pages the chatbot answers from, with the address each one has on the live site. Long how-to pages are
// left out to keep the prompt small. The chatbot links to them from the pages that are here.
const PAGES = [
  ["", "Home"],
  ["about/", "About (the contact form is at /about/#contact)"],
  ["experience/", "Experience"],
  ["tools/", "Tools"],
  ["tools/titus-humanizer/", "titus-humanizer"],
  ["tools/titus-scraper/", "titus-scraper"],
  ["tools/sankofa-snake/", "Sankofa Snake"],
  ["tools/job-script-helper/", "Job Script Helper (write a job script at /tools/job-script-helper/write/, explain one at /tools/job-script-helper/explain/)"],
  ["tools/job-script-helper/clusters/", "Job Script Helper cluster presets"],
  ["book/", "Book a call"],
  ["blog/", "Blog (list of posts)"],
];

// A tag, including attributes whose quoted values contain ">" (the pages keep JSON in data attributes).
const TAG = /<[^>"']*(?:(?:"[^"]*"|'[^']*')[^>"']*)*>/g;
const ENTITIES = { "&nbsp;": " ", "&amp;": "&", "&quot;": '"', "&#39;": "'", "&#x27;": "'", "&lt;": "<", "&gt;": ">", "&rsquo;": "'", "&lsquo;": "'", "&ldquo;": '"', "&rdquo;": '"' };

export function pageText(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i);
  let s = main ? main[0] : html;
  s = s.replace(/<!--[\s\S]*?-->/g, " ");
  s = s.replace(/<(script|style|svg|noscript|template|select|textarea)\b[\s\S]*?<\/\1>/gi, " ");
  s = s.replace(/<(br|\/p|\/li|\/h[1-6]|\/div|\/tr|\/section|\/article|\/dd|\/dt)\b[^>]*>/gi, "\n");
  s = s.replace(TAG, " ");
  s = s.replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? (/^&#(\d+);$/.test(e) ? String.fromCodePoint(Number(e.slice(2, -1))) : " "));
  return s
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").replace(/\s*\(opens in a new tab\)/g, "").trim())
    .filter((line) => line && line.length > 1)
    .join("\n");
}

export function buildFacts(dist = DIST) {
  const parts = [];
  for (const [page, title] of PAGES) {
    const file = path.join(dist, page, "index.html");
    if (!fs.existsSync(file)) throw new Error(`build-chat-facts: ${file} is missing. Run astro build first.`);
    parts.push(`## Page: ${title}\nAddress: /${page}\n\n${pageText(fs.readFileSync(file, "utf8"))}`);
  }
  return parts.join("\n\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const facts = buildFacts();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, facts + "\n");
  console.log(`build-chat-facts: wrote ${OUT} (${facts.length} characters, about ${Math.round(facts.length / 4)} tokens)`);
}
