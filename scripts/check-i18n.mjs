// Fails the build if an English page has no Spanish or no French version.
// It walks the built site, and for every English page it looks for the same path under es/ and fr/.
// The comments admin page is private, so it stays in English only.
import { existsSync, readdirSync, statSync } from "node:fs";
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
if (missing.length) {
  missing.forEach((m) => console.log(`missing: ${m}`));
  console.error(`${missing.length} translated page(s) are missing. Add a Spanish and a French version for each English page.`);
  process.exit(1);
}
console.log(`Translation check passed: all ${pages.length} English pages have Spanish and French versions.`);
