// Blog posts in every language. The English posts live in src/content/blog. A Spanish or French
// version of a post lives in src/content/blog-i18n/es or /fr under the same file name, with its own
// title, description and text. The date, tags and the fiction flag always come from the English post.
import { getCollection, type CollectionEntry } from "astro:content";
import { inLang, locales, type Lang } from "../i18n/routes";

export type Post = CollectionEntry<"blog">;
export type Version = CollectionEntry<"blogI18n">;
// One post as a page in one language shows it. `version` is missing when the post has no
// translation in that language yet, and the page then links to the English post.
export type Listed = { post: Post; version?: Version; title: string; description: string; href: string; english: boolean };

// The English posts, oldest first. Drafts are left out.
export async function englishPosts(): Promise<Post[]> {
  return (await getCollection("blog", (p) => !p.data.draft)).sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
}

export async function versions(lang: Lang): Promise<Map<string, Version>> {
  if (lang === "en") return new Map();
  const all = await getCollection("blogI18n", (v) => v.id.startsWith(`${lang}/`));
  return new Map(all.map((v) => [v.id.slice(lang.length + 1), v]));
}

// Every post as a page in `lang` lists it, oldest first.
export async function listed(lang: Lang): Promise<Listed[]> {
  const [posts, tr] = await Promise.all([englishPosts(), versions(lang)]);
  return posts.map((post) => {
    const version = tr.get(post.id);
    const path = `/blog/${post.id}/`;
    return {
      post, version,
      title: version?.data.title ?? post.data.title,
      description: version?.data.description ?? post.data.description,
      href: version ? `/${lang}${path}` : path,
      english: lang !== "en" && !version,
    };
  });
}

export const postDate = (d: Date, lang: Lang) =>
  d.toLocaleDateString(locales[lang], { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

// Reading time at about 230 words a minute, rounded up.
export const minutes = (body = "") => Math.max(1, Math.ceil(body.split(/\s+/).filter(Boolean).length / 230));

export { inLang };
