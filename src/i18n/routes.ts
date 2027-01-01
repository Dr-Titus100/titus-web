// The site's languages. English is the default and keeps the plain addresses. Spanish pages live
// under /es/ and French pages under /fr/, with the same path after the prefix.
export const langs = ["en", "es", "fr"] as const;
export type Lang = (typeof langs)[number];
export const langNames: Record<Lang, string> = { en: "English", es: "Español", fr: "Français" };
export const locales: Record<Lang, string> = { en: "en-US", es: "es-ES", fr: "fr-FR" };
export const ogLocales: Record<Lang, string> = { en: "en_US", es: "es_ES", fr: "fr_FR" };

// The English paths that have a Spanish and a French version. A link to any other page from a
// Spanish or French page goes to the English page, and the language switcher shows only on these.
export const translated = new Set([
  "/", "/about/", "/experience/", "/tools/", "/privacy/", "/terms/", "/site-map/", "/book/",
  "/tools/titus-humanizer/", "/tools/titus-humanizer/checker/", "/tools/titus-humanizer/rewrite/",
  "/tools/titus-humanizer/any-chatbot/", "/tools/titus-humanizer/install/",
  "/tools/titus-scraper/", "/tools/titus-scraper/how-to-use/", "/tools/titus-scraper/terminal/", "/tools/titus-scraper/plan/",
  "/tools/titus-scraper/try/", "/tools/titus-scraper/sources/", "/tools/titus-scraper/install/",
  "/tools/sankofa-snake/", "/tools/sankofa-snake/play/", "/tools/sankofa-snake/how-to-play/", "/tools/sankofa-snake/teaching/",
  "/tools/job-script-helper/", "/tools/job-script-helper/write/", "/tools/job-script-helper/explain/", "/tools/job-script-helper/clusters/",
  "/blog/", ...translatedPosts(),
]);

// A blog post counts as translated once it has both a Spanish and a French file in src/content/blog-i18n.
function translatedPosts(): string[] {
  const files = Object.keys(import.meta.glob("../content/blog-i18n/*/*.md", { query: "?raw", import: "default" }));
  const slugs = (lang: string) => new Set(files.filter((f) => f.includes(`/${lang}/`)).map((f) => f.replace(/^.*\/|\.md$/g, "")));
  const es = slugs("es");
  const fr = slugs("fr");
  return [...es].filter((s) => fr.has(s) && !s.startsWith("_")).map((s) => `/blog/${s}/`);
}

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

// The path of a page without the site's base and without a language prefix, as in /about/.
export function enPath(pathname: string): string {
  let p = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  if (!p.startsWith("/")) p = "/" + p;
  const m = p.match(/^\/(es|fr)(\/.*)?$/);
  return m ? (m[2] || "/") : p;
}

export function langOf(pathname: string): Lang {
  const p = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  const m = p.match(/^\/(es|fr)(\/|$)/);
  return (m ? m[1] : "en") as Lang;
}

// The path of an English page in the given language, falling back to English when the page has
// no translation yet. A query such as ?seed=1 and a hash such as #contact stay on the end.
export function inLang(lang: Lang, path: string): string {
  const [rest, hash = ""] = path.split("#");
  const [p, query = ""] = rest.split("?");
  const target = lang === "en" || !translated.has(p) ? p : `/${lang}${p}`;
  return target + (query ? `?${query}` : "") + (hash ? `#${hash}` : "");
}
