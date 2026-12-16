// The blog's RSS feeds, newest post first. The English feed at /rss.xml lists every post. The Spanish
// feed at /es/rss.xml and the French one at /fr/rss.xml list the posts that have a version in that language.
import rss from "@astrojs/rss";
import { u } from "./url";
import { postTags, tagLabel } from "./tags";
import { listed } from "./blog";
import type { Lang } from "../i18n/routes";

const meta = {
  en: { title: "Titus Nyarko Nde: Blog", description: "Stories and notes by Titus Nyarko Nde.", language: "en-us", home: "/" },
  es: { title: "Titus Nyarko Nde: Blog en español", description: "Cuentos y notas de Titus Nyarko Nde, en español.", language: "es-es", home: "/es/" },
  fr: { title: "Titus Nyarko Nde : Blog en français", description: "Nouvelles et notes de Titus Nyarko Nde, en français.", language: "fr-fr", home: "/fr/" },
};
export const feedTitle = (lang: Lang) => meta[lang].title;
export const feedPath = (lang: Lang) => (lang === "en" ? "/rss.xml" : `/${lang}/rss.xml`);

export async function feed(lang: Lang, site: URL | undefined) {
  const posts = (await listed(lang)).filter((r) => !r.english).reverse();
  return rss({
    title: meta[lang].title,
    description: meta[lang].description,
    site: new URL(u(meta[lang].home), site).href,
    items: posts.map((r) => ({
      title: r.title,
      description: r.description,
      pubDate: r.post.data.date,
      link: u(r.href),
      categories: postTags(r.post).map((t) => tagLabel(t, lang)),
    })),
    customData: `<language>${meta[lang].language}</language>`,
  });
}
