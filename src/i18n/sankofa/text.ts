// Shared helpers for the Sankofa Snake pages. Each page keeps its words in a JSON file with an
// "en", "es" and "fr" entry. @@/path/@@ marks a link to a page of the site, and %version%,
// %repo% and %release% stand for the game's release fields.
import { u } from "../../lib/url";
import { inLang, type Lang } from "../routes";
import { game, version } from "../../data/sankofa-snake";

type Dict = Record<string, unknown>;

export function fill(s: string, lang: Lang): string {
  return s
    .replace(/@@(.*?)@@/g, (_, p) => u(inLang(lang, p)))
    .replace(/%version%/g, version)
    .replace(/%repo%/g, game.repoUrl)
    .replace(/%release%/g, game.releaseUrl ?? "");
}

export function texts<T extends Dict>(all: Record<Lang, T>, lang: Lang) {
  const t = all[lang];
  const en = all.en;
  const R = (k: string) => fill(String(t[k] ?? en[k]), lang);
  const A = <V,>(k: string) => (t[k] ?? en[k]) as V;
  return { t, R, A };
}
