// Fails the build if an English page has no Spanish or no French version.
// It walks the built site, and for every English page it looks for the same path under es/ and fr/.
// The comments admin page is private, so it stays in English only.
// It also fails if a Spanish or French page links to an English page that has a translation.
// Links marked hreflang="en" and the English-only game reviews (inside lang="en") are allowed.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const dist = new URL("../dist", import.meta.url).pathname;
const langs = ["es", "fr"];
const skip = new Set([...langs, "admin", "skills", "js", "media", "pyodide", "vendor", "_astro"]);
const pages = [];
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  if (statSync(p).isDirectory()) { if (d !== dist || !skip.has(f)) walk(p); }
  else if (f === "index.html") pages.push(relative(dist, d));
});
walk(dist);

const missing = [];
for (const page of pages) {
  for (const lang of langs) {
    if (!existsSync(join(dist, lang, page, "index.html"))) missing.push(`/${lang}/${page ? page + "/" : ""}`);
  }
}
const base = (process.env.SITE_BASE ?? "/titus-web").replace(/\/$/, "");
const english = new Set(pages.map((p) => (p ? `/${p}/` : "/")));
const stray = [];
for (const lang of langs) {
  for (const page of pages) {
    const file = join(dist, lang, page, "index.html");
    if (!existsSync(file)) continue;
    const html = readFileSync(file, "utf8")
      .replace(/<head>[\s\S]*?<\/head>/, "")
      .replace(/<header[\s\S]*?<\/header>/, "")
      .replace(/<(section|div)[^>]*\slang="en"[^>]*>[\s\S]*?<\/\1>/g, "");
    for (const [tag, href] of html.matchAll(/<a\b[^>]*href="([^"#?]*)[^"]*"[^>]*>/g)) {
      if (/hreflang="en"/.test(tag) || !href.startsWith(`${base}/`)) continue;
      const path = href.slice(base.length);
      if (english.has(path)) stray.push(`/${lang}/${page ? page + "/" : ""} links to the English page ${path}`);
    }
  }
}
if (stray.length) {
  stray.forEach((m) => console.log(m));
  console.error(`${stray.length} link(s) on Spanish or French pages go to English pages. Link to the page in the same language.`);
  process.exit(1);
}

if (missing.length) {
  missing.forEach((m) => console.log(`missing: ${m}`));
  console.error(`${missing.length} translated page(s) are missing. Add a Spanish and a French version for each English page.`);
  process.exit(1);
}
console.log(`Translation check passed: all ${pages.length} English pages have Spanish and French versions.`);
