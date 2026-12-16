import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Blog posts live in src/content/blog as Markdown files. Files that start with "_" are skipped.
const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
    // Set to true for stories. The post then shows a "Fiction" label wherever it appears.
    fiction: z.boolean().default(false),
    // Topic tags, such as ["Research", "AI"]. The blog list can be filtered by them. See src/lib/tags.ts.
    tags: z.array(z.string()).default([]),
  }),
});

// Spanish and French versions of the posts, in src/content/blog-i18n/es and /fr. Each file has the
// same name as its English post and only its own title and description. See src/lib/blog.ts.
const blogI18n = defineCollection({
  loader: glob({ pattern: "{es,fr}/[^_]*.md", base: "./src/content/blog-i18n" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
  }),
});

export const collections = { blog, blogI18n };
