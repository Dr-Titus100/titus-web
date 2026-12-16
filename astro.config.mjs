import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// The site is served from https://dr-titus100.github.io/titus-web/ by default.
// With a custom domain, set SITE_URL to the domain and SITE_BASE to "/".
const site = process.env.SITE_URL || "https://dr-titus100.github.io";
const base = process.env.SITE_BASE ?? "/titus-web";

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  // The comment moderation page stays out of the sitemap.
  // Spanish and French pages live under /es/ and /fr/, and the sitemap links each page to its other languages.
  integrations: [sitemap({ filter: (page) => !page.includes("/admin/"), i18n: { defaultLocale: "en", locales: { en: "en", es: "es", fr: "fr" } } })],
});
