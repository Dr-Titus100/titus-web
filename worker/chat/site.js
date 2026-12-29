// Facts the chatbot code needs directly. They must match the site: worker/test/chat.test.mjs checks
// publicEmail against src/data/profile.ts.

// The only email address the site may show. The résumé address never appears in this repo.
export const publicEmail = "ndedrtitusn100@gmail.com";

// The start of each language's addresses: "/" for English, "/es/" and "/fr/" for the translations.
export const langPrefix = (lang) => (lang === "es" || lang === "fr" ? `/${lang}/` : "/");
