// The Experience page's facts in the page's language. English comes from src/data/profile.ts, and
// the Spanish and French files line up with it entry by entry, so links and tags stay in one place.
import * as en from "../data/profile";
import * as es from "./profile.es";
import * as fr from "./profile.fr";
import type { Lang } from "./routes";

const other = { es, fr };

export function profileIn(lang: Lang) {
  if (lang === "en") return { roles: en.roles, education: en.education, publications: en.publications, talks: en.talks, leadership: en.leadership, awards: en.awards, skills: en.skills };
  const t = other[lang];
  const w = t.pubWords;
  const roles = en.roles.map((r, i) => ({ ...r, ...t.roles[i] }));
  const education = en.education.map((e, i) => ({ ...e, ...t.education[i] }));
  const publications = en.publications.map((p) => ({
    ...p,
    cite: p.cite
      .replace(/^Dataset: /, `${w.dataset} `)
      .replace(/^Under review: /, `${w.review} `)
      .replace(/^In preparation: /, `${w.prep} `)
      .replace(" Cited more than 100 times.", ` ${w.cited}`)
      .replace(" Submitted to IEEE JSTARS, and presented at AGU 2025.", ` ${w.submitted}`)
      .replace(" Presented at AGU 2024, the BSU Graduate Showcase 2025 and Hackforth at Treefort Music Fest 2025.", ` ${w.presented}`),
  }));
  return { roles, education, publications, talks: t.talks, leadership: t.leadership, awards: t.awards, skills: t.skills };
}
