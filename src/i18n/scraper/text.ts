// Shared helpers for the Scraper pages. Each page keeps its words in a JSON file with an
// "en", "es" and "fr" entry. @@/path/@@ marks a link to a page of the site, and %version%,
// %repo%, %release% and %zip% stand for the skill's release fields.
import { u } from "../../lib/url";
import { inLang, type Lang } from "../routes";
import skills from "../../data/skills.generated.json";

type Dict = Record<string, unknown>;
const skill = skills["titus-scraper"] as Record<string, string>;

export function fill(s: string, lang: Lang): string {
  return s
    .replace(/@@(.*?)@@/g, (_, p) => u(inLang(lang, p)))
    .replace(/%version%/g, skill.version)
    .replace(/%repo%/g, skill.repoUrl)
    .replace(/%release%/g, skill.releaseUrl ?? "")
    .replace(/%zip%/g, skill.zipUrl ?? "");
}

export function texts<T extends Dict>(all: Record<Lang, T>, lang: Lang) {
  const t = all[lang];
  const en = all.en;
  const R = (k: string) => fill(String(t[k] ?? en[k]), lang);
  const A = <V,>(k: string) => (t[k] ?? en[k]) as V;
  return { t, R, A };
}
