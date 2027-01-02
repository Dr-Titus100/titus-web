import { readFileSync, readdirSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";

// Every page on the site. Add new pages here.
const pages = [
  "",
  "about/",
  "experience/",
  "tools/",
  "blog/",
  "blog/the-exercise-book/",
  "blog/titus-humanizer-release/",
  "blog/ai-fiction-gives-itself-away/",
  "tools/titus-humanizer/",
  "tools/titus-humanizer/checker/",
  "tools/titus-humanizer/rewrite/",
  "tools/titus-humanizer/any-chatbot/",
  "tools/titus-humanizer/install/",
  "tools/titus-scraper/",
  "tools/titus-scraper/how-to-use/",
  "tools/titus-scraper/plan/",
  "tools/titus-scraper/try/",
  "tools/titus-scraper/sources/",
  "tools/titus-scraper/install/",
  "tools/sankofa-snake/",
  "tools/sankofa-snake/play/",
  "tools/sankofa-snake/how-to-play/",
  "tools/sankofa-snake/teaching/",
  "tools/job-script-helper/",
  "tools/job-script-helper/write/",
  "tools/job-script-helper/explain/",
  "tools/job-script-helper/clusters/",
  "privacy/",
  "terms/",
  "book/",
  "site-map/",
  "admin/comments/",
  "admin/chats/",
];

// The pages that also exist in Spanish and French.
const translated = ["", "about/", "experience/", "tools/", "privacy/", "terms/", "site-map/", "book/",
  "tools/titus-humanizer/", "tools/titus-humanizer/checker/", "tools/titus-humanizer/rewrite/", "tools/titus-humanizer/any-chatbot/", "tools/titus-humanizer/install/",
  "tools/titus-scraper/", "tools/titus-scraper/how-to-use/", "tools/titus-scraper/terminal/", "tools/titus-scraper/plan/",
  "tools/titus-scraper/try/", "tools/titus-scraper/sources/", "tools/titus-scraper/install/",
  "tools/sankofa-snake/", "tools/sankofa-snake/play/", "tools/sankofa-snake/how-to-play/", "tools/sankofa-snake/teaching/",
  "tools/job-script-helper/", "tools/job-script-helper/write/", "tools/job-script-helper/explain/", "tools/job-script-helper/clusters/",
  "blog/", ...readdirSync("src/content/blog-i18n/es").filter((f) => f.endsWith(".md") && !f.startsWith("_")).map((f) => `blog/${f.slice(0, -3)}/`)];
pages.push(...["es/", "fr/"].flatMap((l) => translated.map((p) => l + p)));

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

// The comments API lives in the Cloudflare Worker, which `astro preview` doesn't run. Blog posts built
// with SITE_HOST=cloudflare ask it for comments, so every test gets an empty answer here.
test.beforeEach(async ({ page }) => {
  await page.route(/\/api\/comments\?/, (route) => route.fulfill({ contentType: "application/json", body: '{"comments":[]}' }));
  // The Book page asks the Worker for open times. With no Worker here, it gets a week with no open times.
  await page.route(/\/api\/booking\/slots/, (route) => route.fulfill({ json: { timeZone: "America/Boise", length: 30, lengths: [15, 30, 45, 60], platforms: ["meet"], days: [] } }));
  // A stand-in for Cloudflare Turnstile, so the comment form's spam check passes at once without the network.
  await page.route(/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/, (route) => route.fulfill({ contentType: "text/javascript", body: `
    (() => {
      let done = () => {};
      window.turnstile = {
        render(_el, opts) { done = () => opts.callback("test-token"); done(); return "w1"; },
        reset() { done(); },
      };
      const onload = new URL(document.currentScript.src).searchParams.get("onload");
      if (onload) window[onload]();
    })();` }));
});

// The comment form loads the spam check when someone clicks into it. Wait until it has a token.
async function passCheck(page: Page) {
  await page.waitForFunction(() => "turnstile" in window);
}

for (const path of pages) {
  test(`/${path} loads with one h1 and no errors`, async ({ page }) => {
    const errors = collectErrors(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  });

  test(`/${path} has no sideways scrolling or overlapping controls`, async ({ page }) => {
    await page.goto(path);
    // Show content that normally fades in on scroll, so every control has its final position.
    await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("in")));
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "page is wider than the screen").toBeLessThanOrEqual(0);
    const overlaps = await page.evaluate(() => {
      const visible = (el: Element) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.visibility !== "hidden" && s.display !== "none" && r.width > 0 && r.height > 0 && !el.closest("[hidden], [inert]");
      };
      const controls = [...document.querySelectorAll("main button, main .btn, main [role=tab], main input:not([type=hidden]), main select, main textarea")].filter(visible);
      const found: string[] = [];
      for (let i = 0; i < controls.length; i++) {
        for (let j = i + 1; j < controls.length; j++) {
          const a = controls[i], b = controls[j];
          if (a.contains(b) || b.contains(a)) continue;
          const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
          const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
          const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
          if (w > 2 && h > 2) found.push(`${a.textContent?.trim() || a.id} overlaps ${b.textContent?.trim() || b.id}`);
        }
      }
      return found;
    });
    expect(overlaps).toEqual([]);
  });
}

test("the Checker scores the sample text", async ({ page }) => {
  test.setTimeout(180_000);
  const errors = collectErrors(page);
  await page.goto("tools/titus-humanizer/checker/");
  await page.click("#sample");
  await expect(page.locator("#results")).toBeVisible({ timeout: 150_000 });
  await expect(page.locator("#ring")).toContainText(/0\.\d\d/);
  await expect(page.locator("#patterns li")).not.toHaveCount(0);
  await expect(page.locator("#view mark.hl").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("Rewrite switches provider and starts on Gemini again on the next visit", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("tools/titus-humanizer/rewrite/");
  await page.evaluate(() => localStorage.setItem("th.provider", "openai"));
  await page.reload();
  await expect(page.locator('#providers [data-p="gemini"]')).toHaveAttribute("aria-pressed", "true");
  await page.click('#providers [data-p="anthropic"]');
  await expect(page.locator('#providers [data-p="anthropic"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('#providers [data-p="gemini"]')).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#prov-name")).toHaveText("Anthropic Claude");
  await page.reload();
  await expect(page.locator('#providers [data-p="gemini"]')).toHaveAttribute("aria-pressed", "true");
  expect(errors).toEqual([]);
});

test("the Spanish Checker scores the sample and speaks Spanish around the English patterns", async ({ page }) => {
  test.setTimeout(180_000);
  const errors = collectErrors(page);
  await page.goto("es/tools/titus-humanizer/checker/");
  await expect(page.locator("#run")).toHaveText("Revisar el texto");
  await page.click("#sample");
  await expect(page.locator("#results")).toBeVisible({ timeout: 150_000 });
  await expect(page.locator("#ring")).toContainText(/0,\d\d/);
  await expect(page.locator("#ring .ring-tier")).toHaveText(/Alta|Media|Baja/);
  await expect(page.locator("#count")).toHaveText(/palabras$/);
  await expect(page.locator("#patterns")).toHaveAttribute("lang", "en");
  expect(errors).toEqual([]);
});

test("the French Rewrite page names the provider and explains key storage in French", async ({ page }) => {
  await page.goto("fr/tools/titus-humanizer/rewrite/");
  await page.click('#providers [data-p="openai"]');
  await expect(page.locator("#prov-policy")).toHaveText("Lire la politique de confidentialité d'OpenAI");
  await expect(page.locator("#key-where")).toContainText("mémoire de cette page");
  await page.click("#go");
  await expect(page.locator("#toast")).toHaveText("Collez d'abord votre clé d'API");
});

test("the video has Spanish subtitles only on the Spanish page, and the transcript follows the page", async ({ page }) => {
  await page.goto("tools/titus-humanizer/");
  await expect(page.locator("video track")).toHaveCount(0);
  await expect(page.locator("#transcript summary")).toHaveText("Read the transcript");
  await page.goto("es/tools/titus-humanizer/");
  await expect(page.locator("video track")).toHaveAttribute("srclang", "es");
  await expect(page.locator("#transcript")).toHaveAttribute("lang", "es");
  await expect(page.locator("#transcript .transcript-body")).toContainText("Hola, soy Titus.");
  const vtt = await page.request.get(await page.locator("video track").getAttribute("src") as string);
  expect(vtt.status()).toBe(200);
  await page.goto("fr/tools/titus-humanizer/");
  await expect(page.locator("video track")).toHaveAttribute("srclang", "fr");
  await expect(page.locator(".subnav a[aria-current=page]")).toHaveText("Présentation");
});

test("Spanish Try it runs on the sample posts and reports in Spanish", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("es/tools/titus-scraper/try/");
  await expect(page.locator(".subnav a[aria-current=page]")).toHaveText("Pruébalo");
  await page.getByRole("button", { name: "Cargar las publicaciones de ejemplo" }).click();
  await expect(page.locator("#run-status")).toHaveText("Listo. 30 de 33 publicaciones coinciden con la búsqueda.");
  await expect(page.locator("#r-summary")).toContainText("18Coincidencias por hashtag");
  await expect(page.locator("#r-sent tr").first()).toContainText("30%");
  await expect(page.locator("#r-flows tr").first()).toContainText("harbour, después road");
  await expect(page.locator("#r-posts td[lang=en]").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("French Plan a study writes the checklist, the request and the worked study in French", async ({ page }) => {
  await page.goto("fr/tools/titus-scraper/plan/");
  await expect(page.locator("#plan-commands")).toContainText("--approve gdelt,mastodon,bluesky");
  await expect(page.locator("#plan-prompt")).toContainText(/^Utilise titus-scraper pour étudier #BlackLivesMatter/);
  await page.locator('input[name="p-platform"][value="reddit"]').check();
  await expect(page.locator("#plan-todo")).toContainText("Reddit for Researchers");
  await expect(page.locator("#plan-todo")).toContainText("Reddit demande REDDIT_CLIENT_ID");
  await expect(page.locator("#st-types")).toHaveText("Sur les 30 publications gardées, 18 correspondent à un hashtag, 7 à une expression et 5 à un contre-hashtag.");
  await expect(page.locator("#st-hyp")).toContainText(/^Parmi les publications avec #CityBikeLanes/);
  await page.locator("#st-compare").selectOption({ index: 1 });
  await expect(page.locator("#st-null")).toContainText("avant et après l'ouverture");
  await expect(page.locator("#st-h1-out")).toContainText("intervalle à 95 %");
  await expect(page.locator("#st-findings")).toContainText("La recherche a renvoyé 34 publications.");
});

test("the Scraper videos have Spanish and French subtitles on those pages only", async ({ page }) => {
  for (const path of ["tools/titus-scraper/", "tools/titus-scraper/terminal/"]) {
    await page.goto(path);
    await expect(page.locator("video track")).toHaveCount(0);
    for (const lang of ["es", "fr"]) {
      await page.goto(`${lang}/${path}`);
      await expect(page.locator("video track")).toHaveAttribute("srclang", lang);
      const vtt = await page.request.get(await page.locator("video track").getAttribute("src") as string);
      expect(vtt.status()).toBe(200);
    }
  }
  await page.goto("es/tools/titus-scraper/terminal/");
  await expect(page.locator("#transcript .transcript-body")).toContainText("Hola, soy Titus. Esto es titus-scraper,");
});

test("Spanish Teaching runs the lessons and the labs in Spanish", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("es/tools/sankofa-snake/teaching/");
  await expect(page.locator(".subnav a[aria-current=page]")).toHaveText("Enseñanza");
  await expect(page.locator("[data-lang-tabs] [role=tab]")).toHaveText(["Python", "R", "TypeScript"]);
  await expect(page.locator("#python-1 h3")).toHaveText("La cuadrícula y cómo se mueve la serpiente");
  await expect(page.locator("#python-1 pre").first()).toHaveAttribute("lang", "en");
  await page.locator('#lab-grid [data-dir="up"]').click();
  await expect(page.locator("#lab-grid [data-move]")).toHaveText("Giro arriba en la cola. Pulsa Paso para moverte.");
  for (let i = 0; i < 11; i++) await page.locator("#lab-grid [data-step]").click();
  await expect(page.locator("#lab-grid [data-state]")).toContainText("snake:  (5, 19)");
  await page.locator("#lab-daily [data-date]").fill("2026-12-06");
  await expect(page.locator("#lab-daily [data-daily]")).toHaveText("La Granja, con paredes sólidas, un ritmo vivo y potenciadores.");
  await page.locator("#lab-random [data-draw]").click();
  await expect(page.locator("#lab-random [data-chi]")).toContainText("Cada décimo debería tener unos 1000 números.");
  expect(errors).toEqual([]);
});

test("the French game pages mark the game as English and the labs speak French", async ({ page }) => {
  await page.goto("fr/tools/sankofa-snake/play/");
  await expect(page.locator(".subnav a[aria-current=page]")).toHaveText("Jouer");
  await expect(page.locator("[data-sankofa-snake]")).toHaveAttribute("lang", "en");
  await expect(page.locator(".english-note")).toHaveText("Le jeu et le formulaire d'avis sont en anglais pour l'instant.");
  await page.goto("fr/tools/sankofa-snake/how-to-play/");
  await expect(page.locator("[data-sankofa-snake]")).toHaveAttribute("lang", "en");
  await page.goto("fr/tools/sankofa-snake/teaching/");
  await page.locator("#lab-daily [data-date]").fill("2026-12-06");
  await expect(page.locator("#lab-daily [data-daily]")).toHaveText("La Ferme, avec des murs pleins, un rythme soutenu et des bonus.");
  await page.locator('#lab-map [data-preset="closed"]').click();
  await page.locator("#lab-map [data-fill]").click();
  await expect(page.locator("#lab-map [data-mapresult]")).toContainText("Les cases en rouge sont inaccessibles");
  await page.goto("tools/sankofa-snake/play/");
  await expect(page.locator("[data-sankofa-snake]")).not.toHaveAttribute("lang", /./);
});

test("the Sankofa Snake video has Spanish and French subtitles on those pages only", async ({ page }) => {
  await page.goto("tools/sankofa-snake/");
  await expect(page.locator("video track")).toHaveCount(0);
  for (const lang of ["es", "fr"]) {
    await page.goto(`${lang}/tools/sankofa-snake/`);
    await expect(page.locator("video track")).toHaveAttribute("srclang", lang);
    const vtt = await page.request.get(await page.locator("video track").getAttribute("src") as string);
    expect(vtt.status()).toBe(200);
  }
  await expect(page.locator("#transcript .transcript-body")).toContainText("Bonjour, je suis Titus.");
});

// The comments section is built only for Cloudflare (SITE_HOST=cloudflare), where the Worker answers
// /api/comments. Here the API is faked. To run this test, build with SITE_HOST=cloudflare first.
test("the blog list filters posts by tag and keeps the tag in the address", async ({ page }) => {
  await page.goto("blog/");
  const rows = page.locator(".post-row");
  const total = await rows.count();
  await page.getByRole("tab", { name: "Research", exact: true }).click();
  await expect(page).toHaveURL(/\?tag=research$/);
  // Counts come from the page, so adding posts under a tag never breaks this test.
  const research = await page.locator('.post-row[data-tags~="research"]').count();
  expect(research).toBeGreaterThan(0);
  expect(research).toBeLessThan(total);
  await expect(rows.filter({ visible: true })).toHaveCount(research);
  await expect(rows.filter({ visible: true, hasText: "AI fiction gives itself away" })).toHaveCount(1);
  await page.getByRole("tab", { name: "All", exact: true }).click();
  await expect(page).not.toHaveURL(/tag=/);
  await expect(rows.filter({ visible: true })).toHaveCount(total);
  // A tag on a post opens the list already filtered.
  await page.goto("blog/titus-humanizer-release/");
  await page.locator(".eyebrow a.post-tag", { hasText: "Release" }).click();
  await expect(page.getByRole("tab", { name: "Release", exact: true })).toHaveAttribute("aria-selected", "true");
  const release = await page.locator('.post-row[data-tags~="release"]').count();
  expect(release).toBeGreaterThan(0);
  await expect(rows.filter({ visible: true })).toHaveCount(release);
  await expect(rows.filter({ visible: true, hasText: "titus-humanizer" })).toHaveCount(1);
});

test("each home page blog card ends with a Read the post link", async ({ page }) => {
  await page.goto("");
  const cards = page.locator(".home-tile[href*='/blog/'] .link-arrow", { hasText: "Read the post" });
  await expect(cards).toHaveCount(3);
});

test("blog comments list approved comments and replies, and post both", async ({ page }) => {
  const errors = collectErrors(page);
  const posted: any[] = [];
  await page.route(/\/api\/comments(\?.*)?$/, async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      posted.push(req.postDataJSON());
      return route.fulfill({ status: 202, contentType: "application/json", body: JSON.stringify({ status: "pending" }) });
    }
    expect(new URL(req.url()).searchParams.get("post")).toBe("the-exercise-book");
    return route.fulfill({ contentType: "application/json", body: JSON.stringify({ total: 1, count: 2, comments: [
      { id: 1, name: "Ama", body: "Loved it.\nThe <b>fish stall</b> part most.", created: "2026-11-12T10:00:00.000Z", parent: null, author: false },
      { id: 2, name: "Titus Nyarko Nde", body: "Thank you, Ama.", created: "2026-11-12T11:00:00.000Z", parent: 1, author: true },
    ] }) });
  });
  await page.goto("blog/the-exercise-book/");
  test.skip((await page.locator("#comments").count()) === 0, "built without SITE_HOST=cloudflare, so there's no comments section");
  await expect(page.locator("#cm-list > .cm-item")).toHaveCount(1);
  await expect(page.locator("#cm-count")).toHaveText(" (2)");
  // Comment text shows as plain text, never as HTML.
  await expect(page.locator(".cm-body").first()).toContainText("<b>fish stall</b>");
  await expect(page.locator(".cm-body b")).toHaveCount(0);
  // The reply sits under its comment with the Author label.
  const reply = page.locator("#comment-1 .cm-replies .cm-item");
  await expect(reply).toHaveCount(1);
  await expect(reply.locator(".cm-badge")).toHaveText("Author");
  await expect(page.locator("#comment-1 > .cm-meta .cm-badge")).toHaveCount(0);

  await expect(page.locator("#cm-body")).toHaveAttribute("maxlength", "3000");
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toHaveText("Please add your name and a comment.");
  await page.fill("#cm-name", "Kofi");
  await page.fill("#cm-body", "Great story.");
  await passCheck(page);
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toContainText("Your comment will show up here after I read it");
  await expect(page.locator("#cm-body")).toHaveValue("");

  // Reply to the author's reply. It joins the thread, and the form goes back to a comment afterward.
  await reply.getByRole("button", { name: "Reply to Titus Nyarko Nde" }).click();
  await expect(page.locator("#cm-replying")).toBeVisible();
  await expect(page.locator("#cm-replying-name")).toHaveText("Titus Nyarko Nde");
  await expect(page.locator("#cm-send")).toHaveText("Post reply");
  await page.fill("#cm-name", "Esi");
  await page.fill("#cm-body", "Same here.");
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toContainText("Your reply will show up here after I read it");
  await expect(page.locator("#cm-replying")).toBeHidden();
  await expect(page.locator("#cm-send")).toHaveText("Post comment");
  expect(posted).toEqual([
    { post: "the-exercise-book", name: "Kofi", body: "Great story.", trap: false, token: "test-token" },
    { post: "the-exercise-book", name: "Esi", body: "Same here.", trap: false, token: "test-token", parent: 2 },
  ]);
  expect(errors).toEqual([]);
});

// With the spam check on, the Worker answers 201 with the saved comment, and the page shows it at once.
test("a comment that passes the spam check shows at once", async ({ page }) => {
  const errors = collectErrors(page);
  let next = 10;
  await page.route(/\/api\/comments(\?.*)?$/, async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      const sent = req.postDataJSON();
      const comment = { id: next++, name: sent.name, body: sent.body, created: "2026-11-13T12:00:00.000Z", parent: sent.parent ?? null, author: false };
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ status: "approved", comment }) });
    }
    return route.fulfill({ contentType: "application/json", body: JSON.stringify({ total: 1, count: 1, comments: [
      { id: 1, name: "Ama", body: "Loved it.", created: "2026-11-12T10:00:00.000Z", parent: null, author: false },
    ] }) });
  });
  await page.goto("blog/the-exercise-book/");
  test.skip((await page.locator("#comments").count()) === 0, "built without SITE_HOST=cloudflare, so there's no comments section");
  await expect(page.locator("#cm-list > .cm-item")).toHaveCount(1);
  await page.fill("#cm-name", "Kofi");
  await page.fill("#cm-body", "Great story.");
  await passCheck(page);
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toHaveText("Thanks. Your comment is up.");
  await expect(page.locator("#cm-list > .cm-item")).toHaveCount(2);
  await expect(page.locator("#comment-10 > .cm-body")).toHaveText("Great story.");
  await expect(page.locator("#cm-count")).toHaveText(" (2)");

  await page.locator("#comment-1 > .cm-reply-btn").click();
  await page.fill("#cm-name", "Esi");
  await page.fill("#cm-body", "Same here.");
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toHaveText("Thanks. Your reply is up.");
  await expect(page.locator("#comment-1 .cm-replies #comment-11")).toContainText("Same here.");
  await expect(page.locator("#cm-list > .cm-item")).toHaveCount(2);
  await expect(page.locator("#cm-count")).toHaveText(" (3)");
  expect(errors).toEqual([]);
});

// If the first load is slow and a reader posts before it finishes, the new comment must stay in the list.
test("a comment posted before the list loads stays in the list", async ({ page }) => {
  const errors = collectErrors(page);
  let posted!: () => void;
  const postDone = new Promise<void>((resolve) => { posted = resolve; });
  await page.route(/\/api\/comments(\?.*)?$/, async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      const sent = req.postDataJSON();
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ status: "approved",
        comment: { id: 10, name: sent.name, body: sent.body, created: "2026-11-13T12:00:00.000Z", parent: null, author: false } }) });
      posted();
      return;
    }
    await postDone;
    await new Promise((r) => setTimeout(r, 100));
    return route.fulfill({ contentType: "application/json", body: JSON.stringify({ total: 1, count: 1, comments: [
      { id: 1, name: "Ama", body: "Loved it.", created: "2026-11-12T10:00:00.000Z", parent: null, author: false },
    ] }) });
  });
  await page.goto("blog/the-exercise-book/");
  test.skip((await page.locator("#comments").count()) === 0, "built without SITE_HOST=cloudflare, so there's no comments section");
  await page.fill("#cm-name", "Kofi");
  await page.fill("#cm-body", "Great story.");
  await passCheck(page);
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toHaveText("Thanks. Your comment is up.");
  await expect(page.locator("#comment-1")).toBeVisible();
  await expect(page.locator("#cm-list > .cm-item")).toHaveCount(2);
  await expect(page.locator("#comment-10 > .cm-body")).toHaveText("Great story.");
  await expect(page.locator("#cm-count")).toHaveText(" (2)");
  expect(errors).toEqual([]);
});

test("the moderation page lists comments and approves one", async ({ page }) => {
  const errors = collectErrors(page);
  const rows = [
    { id: 2, post: "the-exercise-book", name: "Kofi", body: "Great story.", status: "pending", created: "2026-11-13T09:00:00.000Z", parent: 1, parentName: "Ama", author: false },
    { id: 1, post: "the-exercise-book", name: "Ama", body: "Loved it.", status: "approved", created: "2026-11-12T10:00:00.000Z", parent: null, parentName: null, author: false },
  ];
  const actions: any[] = [];
  await page.route(/\/api\/comments\/admin$/, async (route) => {
    const req = route.request();
    if (req.headers()["authorization"] !== "Bearer right-token") {
      return route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ error: "token" }) });
    }
    if (req.method() === "POST") {
      const body = req.postDataJSON();
      actions.push(body);
      if (body.action === "approve") rows.find((r) => r.id === body.id)!.status = "approved";
      if (body.action === "reply") rows.unshift({ id: 3, post: "the-exercise-book", name: "Titus Nyarko Nde", body: body.body, status: "approved", created: "2026-11-13T10:00:00.000Z", parent: 1, parentName: "Ama", author: true });
      if (body.action === "comment") rows.unshift({ id: 4, post: body.post, name: "Titus Nyarko Nde", body: body.body, status: "approved", created: "2026-11-13T11:00:00.000Z", parent: null, parentName: null, author: true });
      return route.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
    }
    return route.fulfill({ contentType: "application/json", body: JSON.stringify({ comments: rows }) });
  });
  await page.goto("admin/comments/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await page.fill("#mod-token", "wrong-token");
  await page.click("#mod-login button[type=submit]");
  await expect(page.locator("#mod-status")).toHaveText("That token doesn't match the one on the Worker.");
  await expect(page.locator("#mod-lists")).toBeHidden();
  await page.fill("#mod-token", "right-token");
  await page.click("#mod-login button[type=submit]");
  await expect(page.locator("#mod-pending .mod-item")).toHaveCount(1);
  // Forget the token is a pill like Show comments.
  await expect(page.locator("#mod-forget")).toHaveClass("btn");
  await expect(page.locator("#mod-forget")).toHaveCSS("border-radius", await page.locator("#mod-login button[type=submit]").evaluate((b) => getComputedStyle(b).borderRadius));
  await expect(page.locator("#mod-pending .mod-meta")).toContainText("replying to Ama");
  await expect(page.locator("#mod-approved .mod-item")).toHaveCount(1);
  await page.locator("#mod-pending .mod-item").getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.locator("#mod-status")).toHaveText("Approved.");
  await expect(page.locator("#mod-approved .mod-item")).toHaveCount(2);
  await expect(page.locator("#mod-pending-empty")).toBeVisible();
  // Reply to Ama. The reply shows at once with the Author label, and it has no Reply button of its own.
  await page.locator("#mod-approved .mod-item", { hasText: "Loved it." }).getByRole("button", { name: "Reply", exact: true }).click();
  await expect(page.locator("#mod-reply-1")).toHaveAttribute("maxlength", "3000");
  await page.fill("#mod-reply-1", "Thank you, Ama.");
  await page.getByRole("button", { name: "Post reply" }).click();
  await expect(page.locator("#mod-status")).toHaveText("Reply posted.");
  const mine = page.locator("#mod-approved .mod-item", { hasText: "Thank you, Ama." });
  await expect(mine.locator(".mod-badge")).toHaveText("Author");
  await expect(mine.getByRole("button", { name: "Reply", exact: true })).toHaveCount(0);
  // Start a comment of your own. It shows at once with the Author label.
  await expect(page.locator("#mod-new-body")).toHaveAttribute("maxlength", "3000");
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(page.locator("#mod-new-body")).toBeFocused();
  await page.selectOption("#mod-new-post", "the-exercise-book");
  await page.fill("#mod-new-body", "Thanks for reading, everyone.");
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(page.locator("#mod-status")).toHaveText("Comment posted.");
  await expect(page.locator("#mod-new-body")).toHaveValue("");
  const own = page.locator("#mod-approved .mod-item", { hasText: "Thanks for reading, everyone." });
  await expect(own.locator(".mod-badge")).toHaveText("Author");
  expect(actions).toEqual([
    { action: "approve", id: 2 },
    { action: "reply", id: 1, body: "Thank you, Ama." },
    { action: "comment", post: "the-exercise-book", body: "Thanks for reading, everyone." },
  ]);
  // The browser logs the 401 answer to the wrong token. Nothing else should show up.
  expect(errors.filter((e) => !e.includes("401"))).toEqual([]);
});

test("Sankofa Snake starts, runs and pauses", async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.goto("tools/sankofa-snake/play/?seed=1");
  const game = page.locator("[data-sankofa-snake]");
  await expect(game.getByRole("heading", { name: "Sankofa Snake", level: 2 })).toBeVisible();
  await game.getByRole("button", { name: "Play", exact: true }).click();
  const overlay = game.locator("[data-overlay]");
  // Phones are told to press an arrow button or swipe, computers to press a key.
  await expect(overlay.getByText(isMobile ? "Press an arrow or swipe to start." : "Press an arrow key to start.")).toBeVisible();
  await page.keyboard.press("ArrowUp");
  await expect(overlay).toBeHidden();
  await page.keyboard.press("p");
  await expect(overlay.getByText("Paused", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("Sankofa Snake is in the Tools panel and the Tools card opens it", async ({ page, isMobile }) => {
  await page.goto("tools/");
  // A click on the card's screenshot, away from the buttons, opens the game page. The title's link
  // covers the card, so it takes the click (force skips the check that the image itself is on top).
  await page.locator(".tool-feature", { hasText: "Sankofa Snake" }).locator(".tool-shot img").click({ force: true });
  await expect(page).toHaveURL(/\/tools\/sankofa-snake\/$/);
  const nav = page.getByRole("navigation", { name: "Site", exact: true });
  await expect(nav.locator(".nav-tools-link")).toHaveAttribute("aria-current", "true");
  const panel = page.locator("#tools-panel");
  await expect(panel.locator(".tools-head")).toHaveText(["titus-humanizer", "titus-scraper", "Sankofa Snake", "Job Script Helper"]);
  await expect(panel.locator(".tools-link", { hasText: "About the game" })).toHaveAttribute("aria-current", "page");
});

test("the top menu has five items and Tools opens a panel of every tool page", async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.goto("tools/titus-humanizer/checker/");
  const nav = page.getByRole("navigation", { name: "Site", exact: true });
  await expect(nav.locator(".nav-top")).toHaveText(["Tools", "Blog", "Experience", "About", "Book a call"]);
  const tools = nav.locator(".nav-tools-link");
  const panel = page.locator("#tools-panel");
  await expect(tools).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();
  if (isMobile) {
    // The phone menu: Tools slides in a second screen, and Back returns to the menu.
    await page.getByRole("button", { name: "Open menu" }).click();
    await tools.click();
    await expect(page).toHaveURL(/\/checker\/$/);
    await expect(panel).toBeVisible();
    await expect(page.locator(".tools-back")).toBeFocused();
    await page.locator(".tools-back").click();
    await expect(panel).toBeHidden();
    await expect(tools).toBeFocused();
    await tools.click();
    await panel.getByRole("link", { name: "Teaching" }).click();
    await expect(page).toHaveURL(/\/tools\/sankofa-snake\/teaching\/$/);
    await expect(page.locator("#nav")).not.toHaveClass(/open/);
  } else {
    // Resting the pointer on Tools opens the panel, and moving away closes it.
    await tools.hover();
    await expect(panel).toBeVisible();
    await expect(tools).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".nav-scrim")).toBeVisible();
    await expect(panel.locator(".tools-overview")).toHaveText("Overview");
    await expect(panel.locator(".tools-col").nth(1).locator(".tools-link")).toHaveText(["Overview", "Checker", "Rewrite", "Any chatbot", "Install"]);
    await expect(panel.locator(".tools-col").nth(2).locator(".tools-link")).toHaveText(["Overview", "How to use", "Terminal", "Plan a study", "Try it", "Sources", "Install"]);
    await expect(panel.locator(".tools-col").nth(3).locator(".tools-link")).toHaveText(["About the game", "Play game", "How to play", "Teaching"]);
    await expect(panel.locator('[aria-current="page"]')).toHaveText("Checker");
    await page.mouse.move(640, 700);
    await expect(panel).toBeHidden();
    // From the keyboard: Enter opens it and moves to Overview, Escape closes it and returns to Tools.
    await tools.focus();
    await page.keyboard.press("Enter");
    await expect(panel).toBeVisible();
    await expect(panel.locator(".tools-overview")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(tools).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(panel.locator(".tools-overview")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/tools\/$/);
    await expect(nav.locator(".nav-tools-link")).toHaveAttribute("aria-current", "page");
  }
  expect(errors).toEqual([]);
});

test("a tap on Tools opens the panel and a second tap goes to the Overview", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, viewport: { width: 1024, height: 768 }, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto("fr/blog/");
  const tools = page.locator(".nav-tools-link");
  await tools.tap();
  await expect(page.locator("#tools-panel")).toBeVisible();
  await expect(page).toHaveURL(/\/fr\/blog\/$/);
  await expect(page.locator(".tools-back")).toBeHidden();
  await tools.tap();
  await expect(page).toHaveURL(/\/fr\/tools\/$/);
  await ctx.close();
});

test("Sankofa Snake has About, Play game, How to play and Teaching tabs", async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.goto("tools/sankofa-snake/");
  const tabs = page.getByRole("navigation", { name: "Sankofa Snake" });
  // On a phone the tabs fold into a menu button.
  const open = async () => { if (isMobile) await page.getByRole("button", { name: "Open the Sankofa Snake menu" }).click(); };
  await expect(tabs.locator(".subnav-links a")).toHaveText(["About the game", "Play game", "How to play", "Teaching"]);
  await expect(tabs.locator(".subnav-links a", { hasText: "About the game" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("[data-sankofa-snake]")).toHaveCount(0);

  // The Play game tab has the three buttons and leaves How to play to its own tab.
  await open();
  await tabs.getByRole("link", { name: "Play game" }).click();
  await expect(page).toHaveURL(/\/tools\/sankofa-snake\/play\/$/);
  const game = page.locator("[data-sankofa-snake]");
  for (const name of ["Play", "Daily challenge", "Choose a level"]) {
    await expect(game.getByRole("button", { name, exact: true })).toBeVisible();
  }
  await expect(game.getByRole("button", { name: "How to play" })).toHaveCount(0);

  // The How to play tab shows the rules and the switches, with no Back or Play button.
  await open();
  await tabs.getByRole("link", { name: "How to play" }).click();
  await expect(page).toHaveURL(/\/tools\/sankofa-snake\/how-to-play\/$/);
  const help = page.locator("[data-sankofa-snake]");
  await expect(help.getByText("Eat 20 cowrie shells to clear a level")).toBeVisible();
  await expect(help.getByRole("button", { name: "Sound", exact: true })).toBeVisible();
  await expect(help.getByRole("button", { name: "Back" })).toHaveCount(0);
  await expect(help.getByRole("button", { name: "Play", exact: true })).toHaveCount(0);
  expect(errors).toEqual([]);
});

// Like the blog comments test, this needs a build with SITE_HOST=cloudflare, and fakes /api/comments.
test("Sankofa Snake reviews show ratings, sort, and post a review and a reply", async ({ page }) => {
  const errors = collectErrors(page);
  const posted: any[] = [];
  let next = 20;
  await page.route(/\/api\/comments(\?.*)?$/, async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      const sent = req.postDataJSON();
      posted.push(sent);
      const comment = { id: next++, name: sent.name, body: sent.body, created: "2026-11-19T12:00:00.000Z", parent: sent.parent ?? null, author: false, rating: sent.rating ?? null, favorite: sent.favorite ?? null };
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ status: "approved", comment }) });
    }
    expect(new URL(req.url()).searchParams.get("post")).toBe("games/sankofa-snake");
    return route.fulfill({ contentType: "application/json", body: JSON.stringify({
      total: 2, count: 3,
      ratings: { count: 2, average: 7, counts: [0, 0, 0, 1, 0, 0, 0, 0, 0, 1] },
      comments: [
        { id: 1, name: "Ama", body: "The Ocean level is hard.", created: "2026-11-15T10:00:00.000Z", parent: null, author: false, rating: 4, favorite: "ocean" },
        { id: 2, name: "Kwame", body: "", created: "2026-11-16T10:00:00.000Z", parent: null, author: false, rating: 10, favorite: null },
        { id: 3, name: "Titus Nyarko Nde", body: "Try Practice first.", created: "2026-11-16T11:00:00.000Z", parent: 1, author: true, rating: null, favorite: null },
      ],
    }) });
  });
  await page.goto("tools/sankofa-snake/play/");
  test.skip((await page.locator("#reviews").count()) === 0, "built without SITE_HOST=cloudflare, so there's no reviews section");
  const reviews = page.locator("#reviews");
  await expect(reviews.getByRole("heading", { name: /Community reviews/ })).toBeVisible();
  await expect(reviews.locator(".rv-intro")).toHaveText("Ratings and reviews from players on this website.");
  await expect(reviews.locator("#cm-agree")).toContainText("you agree to the posting rules and confirm you're 13 or older");
  await expect(reviews.locator("#cm-agree a")).toHaveAttribute("href", /\/terms\/#posting-rules$/);
  await expect(page.locator("#rv-average")).toHaveText("7.0");
  await expect(page.locator("#rv-total")).toHaveText("From 2 ratings");
  await expect(page.locator("#rv-bars li")).toHaveCount(10);
  await expect(page.locator("#rv-bars li").first()).toHaveAttribute("aria-label", "10 out of 10: 1 rating");
  await expect(page.locator("#review-1 .rv-score")).toHaveAttribute("aria-label", "Rated 4 out of 10");
  await expect(page.locator("#review-1 .rv-fav")).toHaveText("Favorite: Level 8, Ocean");
  await expect(page.locator("#review-1 .cm-replies .cm-badge")).toHaveText("Author");

  // Newest first, then by rating either way.
  const tops = page.locator("#cm-list > .cm-item > .cm-meta strong");
  await expect(tops).toHaveText(["Kwame", "Ama"]);
  await page.getByRole("button", { name: "Lowest rated" }).click();
  await expect(tops).toHaveText(["Ama", "Kwame"]);
  await expect(page.getByRole("button", { name: "Lowest rated" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Highest rated" }).click();
  await expect(tops).toHaveText(["Kwame", "Ama"]);

  // A review needs a rating. The text is optional.
  await page.fill("#cm-name", "Esi");
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toHaveText("Please pick a rating from 1 to 10.");
  await page.locator("#rv-rating label", { hasText: /^8$/ }).click();
  await page.selectOption("#rv-favorite-level", "daily");
  await page.fill("#cm-body", "The daily challenge is fun.");
  await passCheck(page);
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toHaveText("Thanks. Your review is up.");
  await expect(page.locator("#rv-total")).toHaveText("From 3 ratings");
  await expect(page.locator("#rv-average")).toHaveText("7.3");
  await expect(page.locator("#review-20 .rv-score")).toHaveAttribute("aria-label", "Rated 8 out of 10");

  // A reply to someone else's review has no rating, and needs text.
  await page.locator("#review-2").getByRole("button", { name: "Reply to Kwame" }).first().click();
  await expect(page.locator("#rv-rating")).toBeHidden();
  await expect(page.locator("#rv-favorite")).toBeHidden();
  await expect(page.locator("#cm-send")).toHaveText("Post reply");
  await page.fill("#cm-name", "Yaw");
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toHaveText("Please add your name and a reply.");
  await page.fill("#cm-body", "Agreed, the Village is the best.");
  await page.click("#cm-send");
  await expect(page.locator("#review-2 .cm-replies .cm-item")).toHaveCount(1);
  await expect(page.locator("#rv-total")).toHaveText("From 3 ratings");
  await expect(page.locator("#rv-rating")).toBeVisible();
  expect(posted).toEqual([
    { post: "games/sankofa-snake", name: "Esi", body: "The daily challenge is fun.", trap: false, token: "test-token", rating: 8, favorite: "daily" },
    { post: "games/sankofa-snake", name: "Yaw", body: "Agreed, the Village is the best.", trap: false, token: "test-token", parent: 2 },
  ]);
  expect(errors).toEqual([]);
});

// Like the reviews test, this needs a build with SITE_HOST=cloudflare. It fakes /api/comments and the report API.
test("readers can report a review or a reply, but not the author's notes", async ({ page }) => {
  const errors = collectErrors(page);
  const reports: any[] = [];
  await page.route(/\/api\/comments(\?.*)?$/, (route) => route.fulfill({ contentType: "application/json", body: JSON.stringify({
    total: 1, count: 3,
    ratings: { count: 1, average: 4, counts: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0] },
    comments: [
      { id: 1, name: "Ama", body: "Buy cheap shoes here.", created: "2026-11-15T10:00:00.000Z", parent: null, author: false, rating: 4 },
      { id: 2, name: "Kofi", body: "Call me at home.", created: "2026-11-15T11:00:00.000Z", parent: 1, author: false },
      { id: 3, name: "Titus Nyarko Nde", body: "Thanks.", created: "2026-11-16T11:00:00.000Z", parent: 1, author: true },
    ],
  }) }));
  // The first report waits until the test lets it through, to open another form while it's sending.
  let release = () => {};
  const held = new Promise<void>((r) => { release = r; });
  await page.route(/\/api\/comments\/report$/, async (route) => {
    const sent = route.request().postDataJSON();
    reports.push(sent);
    if (sent.id === 1) await held;
    if (sent.id === 2) return route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "missing" }) });
    return route.fulfill({ status: 202, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });
  await page.goto("tools/sankofa-snake/play/");
  test.skip((await page.locator("#reviews").count()) === 0, "built without SITE_HOST=cloudflare, so there's no reviews section");
  await expect(page.locator("#review-1 > .cm-report-btn")).toBeVisible();
  // The author's note has no Report link.
  await expect(page.locator("#review-3 .cm-report-btn")).toHaveCount(0);

  const report = page.getByRole("button", { name: "Report Ama's review" });
  await report.click();
  await expect(report).toHaveAttribute("aria-expanded", "true");
  const box = page.locator("#review-1 > .cm-report");
  await expect(box.getByRole("radio")).toHaveCount(4);
  await box.getByRole("button", { name: "Send report" }).click();
  await expect(box.locator(".cm-report-status")).toHaveText("Please pick a reason.");
  await box.getByLabel("Spam or advertising").check();
  await box.getByRole("button", { name: "Send report" }).click();
  await expect(box.locator(".cm-report-status")).toHaveText("Sending...");
  // Open another report while the first is sending. The first one finishing must leave it open.
  await page.getByRole("button", { name: "Report Kofi's reply" }).click();
  const second = page.locator("#review-2 > .cm-report");
  await second.getByLabel("Shares someone's personal information").check();
  release();
  await expect(page.locator("#review-1 > .cm-done")).toHaveText("Thanks for the report. I'll take a look.");
  await expect(page.getByRole("button", { name: "Report Ama's review" })).toHaveCount(0);
  await expect(second).toBeVisible();
  await expect(second.getByLabel("Shares someone's personal information")).toBeChecked();

  // A reply that's gone says so, and the form stays open.
  await second.getByRole("button", { name: "Send report" }).click();
  await expect(second.locator(".cm-report-status")).toHaveText("This reply isn't on the site anymore.");
  await second.getByRole("button", { name: "Cancel" }).click();
  await expect(second).toHaveCount(0);
  expect(reports).toEqual([{ id: 1, reason: "spam" }, { id: 2, reason: "personal" }]);
  // The browser logs the 404 answer. Nothing else should show up.
  expect(errors.filter((e) => !e.includes("404"))).toEqual([]);
});

test("the moderation page lists reported comments, and Keep it clears the reports", async ({ page }) => {
  const errors = collectErrors(page);
  const rows: any[] = [
    { id: 1, post: "games/sankofa-snake", name: "Ama", body: "Buy cheap shoes here.", status: "approved", created: "2026-11-15T10:00:00.000Z", parent: null, parentName: null, author: false, rating: 4, reports: { spam: 2, other: 1 } },
    { id: 2, post: "the-exercise-book", name: "Kofi", body: "Nice.", status: "approved", created: "2026-11-14T10:00:00.000Z", parent: null, parentName: null, author: false },
  ];
  const actions: any[] = [];
  await page.route(/\/api\/comments\/admin$/, async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      const body = req.postDataJSON();
      actions.push(body);
      if (body.action === "dismiss") delete rows.find((r) => r.id === body.id).reports;
      return route.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true }) });
    }
    return route.fulfill({ contentType: "application/json", body: JSON.stringify({ comments: rows }) });
  });
  await page.goto("admin/comments/");
  await page.fill("#mod-token", "right-token");
  await page.click("#mod-login button[type=submit]");
  const reported = page.locator("#mod-reported .mod-item");
  await expect(reported).toHaveCount(1);
  await expect(page.locator("#mod-reported-count")).toHaveText("(1)");
  await expect(reported.locator(".mod-flag")).toHaveText("Reported 3 times: spam or advertising (2), something else (1)");
  // It still shows in its usual list, with the flag.
  await expect(page.locator("#mod-approved .mod-item .mod-flag")).toHaveCount(1);
  await reported.getByRole("button", { name: "Keep it" }).click();
  await expect(page.locator("#mod-status")).toHaveText("Kept, and its reports are cleared.");
  await expect(page.locator("#mod-reported-empty")).toBeVisible();
  await expect(page.locator(".mod-flag")).toHaveCount(0);
  expect(actions).toEqual([{ action: "dismiss", id: 1 }]);
  expect(errors).toEqual([]);
});

test("the game pages have their own link preview image", async ({ page }) => {
  for (const path of ["tools/sankofa-snake/", "tools/sankofa-snake/play/", "tools/sankofa-snake/how-to-play/"]) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/sankofa-snake\.png$/);
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /Sankofa bird logo/);
  }
  const res = await page.request.get("og/sankofa-snake.png");
  expect(res.status()).toBe(200);
});

test("the game pages load the game with its version in the address, so a new release reaches every browser", async ({ page }) => {
  const games = JSON.parse(readFileSync(new URL("../src/data/games.generated.json", import.meta.url), "utf8"));
  const version = games["sankofa-snake"].version.replace(/^v/, "").replace(/\./g, "\\.");
  for (const path of ["tools/sankofa-snake/play/", "tools/sankofa-snake/how-to-play/"]) {
    await page.goto(path);
    await expect(page.locator('script[src*="sankofa-snake.js"]')).toHaveAttribute("src", new RegExp(`sankofa-snake\\.js\\?v=${version}$`));
    await expect(page.locator('link[href*="sankofa-snake.css"]')).toHaveAttribute("href", new RegExp(`sankofa-snake\\.css\\?v=${version}$`));
  }
});

test("each part of the site has its own footer note, and only the Humanizer pages mention the Checker", async ({ page }) => {
  const notes: [string, RegExp, RegExp | null][] = [
    // On Cloudflare the note also covers the Checker's Humanize button and links to its privacy section.
    ["tools/titus-humanizer/", /The Checker runs in your browser/, /\/privacy\/(#humanize)?$/],
    ["tools/titus-humanizer/checker/", /The Checker runs in your browser/, /\/privacy\/(#humanize)?$/],
    ["tools/titus-scraper/", /Try it and Plan a study run in your browser/, /\/privacy\/#titus-scraper$/],
    ["tools/titus-scraper/try/", /Try it and Plan a study run in your browser/, /\/privacy\/#titus-scraper$/],
    ["tools/sankofa-snake/", /Sankofa Snake runs in your browser/, /\/privacy\/#sankofa-snake$/],
    ["tools/sankofa-snake/play/", /Sankofa Snake runs in your browser/, /\/privacy\/#sankofa-snake$/],
    ["tools/sankofa-snake/how-to-play/", /Sankofa Snake runs in your browser/, /\/privacy\/#sankofa-snake$/],
    ["tools/job-script-helper/", /Job Script Helper runs in your browser/, /\/privacy\/#job-script-helper$/],
    ["tools/job-script-helper/write/", /Job Script Helper runs in your browser/, /\/privacy\/#job-script-helper$/],
    ["blog/", /Comments are saved on this site|no analytics/, /\/privacy\/(#comments)?$/],
    ["about/", /contact form go through Web3Forms/, /\/privacy\/$/],
    ["privacy/", /ask me through the contact form/, null],
    ["terms/", /These terms cover the tools/, /\/privacy\/$/],
    ["", /no analytics or tracking/, /\/privacy\/$/],
    ["tools/", /no analytics or tracking/, /\/privacy\/$/],
    ["experience/", /no analytics or tracking/, /\/privacy\/$/],
  ];
  for (const [path, text, privacy] of notes) {
    await page.goto(path);
    const note = page.locator(".footer-note");
    await expect(note, path).toContainText(text);
    if (!path.startsWith("tools/titus-humanizer/")) await expect(note, path).not.toContainText("Checker");
    if (privacy) await expect(note.locator('a[href*="/privacy/"]'), path).toHaveAttribute("href", privacy);
    else await expect(note.locator('a[href*="/privacy/"]'), path).toHaveCount(0);
  }
});

test("the Scraper has its own menu item and tabs, and the Tools page lists it", async ({ page, isMobile }) => {
  await page.goto("tools/");
  await expect(page.locator(".tool-feature", { hasText: "titus-scraper" })).toBeVisible();
  await page.goto("tools/titus-scraper/");
  await expect(page.locator(".nav-tools-link")).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#tools-panel .tools-link", { hasText: "Overview" }).nth(1)).toHaveAttribute("aria-current", "page");
  const tabs = page.getByRole("navigation", { name: "Scraper" });
  await expect(tabs.locator(".subnav-links a")).toHaveText(["Overview", "How to use", "Terminal", "Plan a study", "Try it", "Sources", "Install"]);
  await expect(tabs.locator(".subnav-links a", { hasText: "Overview" })).toHaveAttribute("aria-current", "page");
});

test("Try it analyses the sample posts in the browser and sends nothing", async ({ page }) => {
  const errors = collectErrors(page);
  const requests: string[] = [];
  await page.goto("tools/titus-scraper/try/");
  page.on("request", (r) => { if (!/\.(js|css|txt|woff2)(\?|$)/.test(new URL(r.url()).pathname)) requests.push(r.url()); });
  await page.getByRole("button", { name: "Load the sample posts" }).click();
  await expect(page.locator("#run-status")).toHaveText("Done. 30 of 33 posts match the query.");
  // The same counts the tool's own Query class gives for these posts.
  await expect(page.locator("#r-summary")).toContainText("18Matched by hashtag");
  await expect(page.locator("#r-summary")).toContainText("7Matched by phrase");
  await expect(page.locator("#r-summary")).toContainText("5Counter-tag matches");
  await expect(page.locator("#r-sent tr").first()).toContainText("30%");
  await expect(page.locator("#r-network svg circle")).not.toHaveCount(0);
  await expect(page.locator("#r-cloud svg text")).not.toHaveCount(0);
  await expect(page.locator("#r-flows tr").first()).toContainText("harbour, then road");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download the results as CSV" }).click();
  expect((await download).suggestedFilename()).toBe("titus-scraper-try-it.csv");
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
});

test("Try it reads a CSV file with a date and platform column", async ({ page }) => {
  await page.goto("tools/titus-scraper/try/");
  await page.getByRole("tab", { name: "Open a CSV file" }).click();
  await page.locator("#file").setInputFiles({ name: "posts.csv", mimeType: "text/csv", buffer: Buffer.from(
    'created_at,platform,text\n2026-01-01,bluesky,"Love the new #parks plan, great work!"\n2026-01-02,mastodon,"The #parks plan is terrible, sad"\n2026-01-03,bluesky,Nothing to see here\n') });
  await expect(page.locator("#col-text")).toHaveValue("2");
  await page.locator("#q-value").fill("#parks");
  await page.getByRole("button", { name: "Analyse the posts" }).click();
  await expect(page.locator("#run-status")).toHaveText("Done. 2 of 3 posts match the query.");
  await expect(page.locator("#r-sent")).toContainText("bluesky");
  // Only the two matching posts count, one bar for each day.
  await expect(page.locator("#r-volume svg rect")).toHaveCount(2);
});

test("Plan a study quotes hashtags for the shell and lists the approvals", async ({ page }) => {
  await page.goto("tools/titus-scraper/plan/");
  const cmd = page.locator("#plan-commands");
  await expect(cmd).toContainText("--value '#BlackLivesMatter'");
  await expect(cmd).toContainText("--country Ghana");
  await expect(cmd).toContainText("--approve gdelt,mastodon,bluesky");
  await page.locator("#p-max").fill("100");
  await expect(cmd).toContainText("--max-posts 100");
  await page.locator('input[name="p-platform"][value="reddit"]').check();
  await expect(page.locator("#plan-todo")).toContainText("Reddit for Researchers");
  await expect(page.locator("#plan-prompt")).toContainText("I need about 100 posts in total.");
});

test("Plan a study follows the current titus-scraper rules", async ({ page }) => {
  await page.goto("tools/titus-scraper/plan/");
  await expect(page.locator('input[name="p-platform"][value="threads"]')).toHaveCount(0);
  await expect(page.locator('input[name="p-platform"][value="instagram"]')).toHaveCount(0);
  await expect(page.locator("#plan-commands")).toContainText("policy-audit --data");
  await expect(page.locator("#plan-todo")).toContainText("include-mastodon");
  await page.locator('input[name="p-platform"][value="reddit"]').check();
  await expect(page.locator("#plan-todo")).toContainText("REDDIT_USER_AGENT");
  await expect(page.locator("#plan-todo")).toContainText("Set basis to platform");
  await expect(page.locator("#plan-commands")).toContainText("set decision=approve, basis, reviewer");
});

test("the Sources tab labels each outlet and shows the permission table", async ({ page }) => {
  await page.goto("tools/titus-scraper/sources/");
  await expect(page.locator("table").first()).not.toContainText("Threads");
  await expect(page.locator("#outlets .lead")).toContainText("165 English-language outlets");
  await expect(page.locator("#outlets .lead")).toContainText("20 of them reach the text Claude or ChatGPT reads by default");
  await expect(page.locator("#outlets li .ostat")).toHaveCount(165);
  const ghana = page.locator("#outlets details", { has: page.locator("summary", { hasText: /^Ghana/ }) });
  await expect(ghana.locator("li", { hasText: "GhanaWeb" })).toContainText("Headlines only");
  await expect(page.locator("main")).toContainText("graph.facebook.com");
  const perms = page.locator("#permissions tbody tr");
  await expect(perms).toHaveCount(8);
  await expect(perms.filter({ hasText: "unknown" }).first().locator("td")).toHaveText(["Allow", "Allow", "Review", "Review", "Review", "Deny", "Allow"]);
});

test("the footer has a column for each tool and the game", async ({ page }) => {
  await page.goto("");
  const cols = page.locator(".footer-col summary");
  await expect(cols).toHaveText(["Humanizer", "Scraper", "Sankofa Snake", "Job Script Helper", "Work and writing", "About Titus", "Professional profiles", "Social media"]);
  const game = page.locator(".footer-col", { has: page.locator("summary", { hasText: "Sankofa Snake" }) });
  await expect(game.locator("a")).toHaveText(["About the game", "Play game", "How to play", "Teaching"]);
  const socials = page.locator(".footer-col", { has: page.locator("summary", { hasText: "Social media" }) }).locator("a");
  await expect(socials).toHaveText([/^Facebook/, /^TikTok/, /^Instagram/]);
  expect(await socials.evaluateAll((els) => els.map((e) => e.getAttribute("href")))).toEqual([
    "https://www.facebook.com/nden.titus",
    "https://www.tiktok.com/@dr_titus100",
    "https://www.instagram.com/dr_titus100/",
  ]);
});

test("each video has a transcript whose button reads Close while it is open", async ({ page }) => {
  const videos: [string, RegExp, RegExp][] = [
    ["tools/titus-humanizer/", /titus-humanizer-live-demo-poster\.jpg/, /This is titus-humanizer/],
    ["tools/titus-scraper/", /titus-scraper-promo-poster\.jpg/, /Meet titus-scraper/],
    ["tools/titus-scraper/terminal/", /titus-scraper-live-demo-poster\.jpg/, /This is titus-scraper/],
    ["tools/sankofa-snake/", /sankofa-snake-live-demo-poster\.jpg/, /This is Sankofa Snake/],
  ];
  for (const [path, poster, words] of videos) {
    await page.goto(path);
    await expect(page.locator("#video video"), path).toHaveAttribute("poster", poster);
    const button = page.locator("#transcript summary");
    await expect(button, path).toHaveText("Read the transcript");
    await button.click();
    await expect(page.locator("#transcript .transcript-body"), path).toContainText(words);
    await expect(button, path).toHaveText("Close the transcript");
    await button.click();
    await expect(page.locator("#transcript .transcript-body"), path).toBeHidden();
    await expect(button, path).toHaveText("Read the transcript");
  }
});

test("the Install pages have no video, and the Humanizer Install page scores a file from the terminal", async ({ page }) => {
  for (const path of ["tools/titus-humanizer/install/", "tools/titus-scraper/install/"]) {
    await page.goto(path);
    await expect(page.locator("video"), path).toHaveCount(0);
  }
  await page.goto("tools/titus-humanizer/install/");
  await expect(page.locator("#terminal h2")).toHaveText("Score a file from the terminal");
  await expect(page.locator("#t2")).toHaveText("python3 titus_tools.py score draft.docx");
});

test("the Terminal tab walks through a study and copies working commands", async ({ page }) => {
  await page.goto("tools/titus-scraper/terminal/");
  await expect(page.locator("ol.term > li")).toHaveCount(15);
  await expect(page.locator("#s5")).toContainText('ts init "${Q[@]}" "${P[@]}" "${W[@]}"');
});

test("the home page shows each tool as a card with its GIF, and the Tools page uses the same GIFs", async ({ page }) => {
  await page.goto("");
  const cards = page.locator(".home-tool");
  await expect(cards).toHaveCount(4);
  await expect(cards.locator("h3")).toHaveText(["titus-humanizer", "titus-scraper", "Sankofa Snake", "Job Script Helper"]);
  await expect(cards.locator("img").first()).toHaveAttribute("src", /\/media\/tools\/titus-humanizer\.gif$/);
  await page.goto("tools/");
  for (const n of ["titus-humanizer", "titus-scraper-2026-12", "sankofa-snake"]) {
    await expect(page.locator(`.tool-shot img[src$="/media/tools/${n}.gif"]`)).toHaveCount(1);
  }
  await page.goto("");
  await expect(page.locator(".home-tool img").nth(1)).toHaveAttribute("src", /\/media\/tools\/titus-scraper-2026-12\.gif$/);
});

test("the Scraper's Codex tab has the plugin commands", async ({ page }) => {
  await page.goto("tools/titus-scraper/install/");
  await page.getByRole("tab", { name: "Codex" }).click();
  await expect(page.locator("#cx0")).toHaveText("codex plugin marketplace add Dr-Titus100/titus-scraper\ncodex plugin add titus-scraper@titus-scraper");
});

test("the Teaching page has Python, R and TypeScript tabs with six lessons each", async ({ page }) => {
  await page.goto("tools/sankofa-snake/teaching/");
  await expect(page.locator('[aria-label="Language"] [role="tab"]')).toHaveText(["Python", "R", "TypeScript"]);
  for (const id of ["python", "r", "typescript"]) await expect(page.locator(`#l-${id} article.lesson`)).toHaveCount(6);
  await expect(page.locator("#l-python")).toBeVisible();
  await page.locator("#tab-l-r").click();
  await expect(page.locator("#l-r")).toBeVisible();
  await expect(page.locator("#l-python")).toBeHidden();
  await expect(page.locator("#r-1-try")).toContainText('test_that("wraps around the top of the Farm"');
  await page.goto("tools/sankofa-snake/teaching/#typescript-4");
  await expect(page.locator("#l-typescript")).toBeVisible();
});

test("the Teaching labs run the game's rules in the browser", async ({ page }) => {
  await page.goto("tools/sankofa-snake/teaching/");
  // Lesson 1: 11 moves up from row 10 wrap to row 19.
  await page.locator('#lab-grid [data-dir="up"]').click();
  for (let i = 0; i < 11; i++) await page.locator("#lab-grid [data-step]").click();
  await expect(page.locator("#lab-grid [data-state]")).toContainText("snake:  (5, 19)");
  // Lesson 4: seed 1 gives 0.62707 first, as in Python and R, and the daily challenge matches the game.
  await expect(page.locator("#lab-random [data-numbers] tr").first()).toContainText("0.62707");
  await page.locator("#lab-daily [data-date]").fill("2026-12-06");
  await expect(page.locator("#lab-daily [data-daily]")).toHaveText("The Farm, with solid walls, a brisk pace and power-ups.");
  // Lesson 3: a closed wall leaves 46 open cells out of reach.
  await page.locator('#lab-map [data-preset="closed"]').click();
  await page.locator("#lab-map [data-fill]").click();
  await expect(page.locator("#lab-map [data-mapresult]")).toContainText("reached 40 of 86 open cells");
  // Lesson 5: throwing the leftover away costs a move at 50 frames a second.
  await page.locator("#lab-loop [data-fps]").fill("50");
  await page.locator("#lab-loop [data-drop]").check();
  await expect(page.locator("#lab-loop [data-loopresult]")).toContainText("made 5 moves");
});

test("a page that ends in a soft section keeps it apart from the footer", async ({ page }) => {
  for (const path of ["tools/titus-scraper/install/", "about/", "tools/titus-scraper/plan/"]) {
    await page.goto(path);
    const [last, foot] = await page.evaluate(() => {
      const sections = document.querySelectorAll("main > section");
      const bg = (e: Element) => getComputedStyle(e).backgroundColor;
      return [bg(sections[sections.length - 1]), bg(document.querySelector("footer")!)];
    });
    expect(last).not.toBe(foot);
  }
});

test("the footer shows the background photo on every kind of page", async ({ page, request }) => {
  for (const path of ["", "tools/titus-scraper/", "tools/sankofa-snake/"]) {
    await page.goto(path);
    const img = await page.locator("footer").evaluate((e) => getComputedStyle(e).backgroundImage);
    expect(img).toContain("footer-bg");
  }
  expect((await request.get("images/footer-bg.webp")).ok()).toBe(true);
  expect((await request.get("images/footer-bg.jpg")).ok()).toBe(true);
});

test("the worked study on Plan a study runs every step on the sample posts", async ({ page }) => {
  await page.goto("tools/titus-scraper/plan/");
  await expect(page.locator("#study article.st-session")).toHaveCount(9);
  // Cleaning: 34 posts, one duplicate, one false match and two that match nothing.
  await expect(page.locator("#st-funnel li").last()).toContainText("30");
  await expect(page.locator("#st-types")).toHaveText("Of the 30 kept posts, 18 matched a hashtag, 7 matched a phrase and 5 matched a counter-tag.");
  // The post tester explains each decision.
  await page.getByRole("button", { name: "A phone game" }).click();
  await expect(page.locator("#st-test-out")).toContainText("false match");
  // A wider alias brings the fire service headline in.
  await page.locator("#st-alias").fill("#BikeLanes, bike lane, Harbour Road");
  await expect(page.locator("#st-types")).toContainText("Of the 31 kept posts");
  // Tone, the tests and the findings come from the same numbers.
  await expect(page.locator("#st-tone tr")).toHaveCount(31);
  await expect(page.locator("#st-h1-out")).toContainText("95% interval");
  await expect(page.locator("#st-findings")).toContainText("The search returned 34 posts.");
  // Students can label posts and compare with VADER.
  await page.locator("#st-tone select").first().selectOption("positive");
  await expect(page.locator("#st-agree")).toContainText("You labelled 1 post.");
  // The study fills the planner and its commands.
  await page.locator("#st-fill").click();
  await expect(page.locator("#plan-commands")).toContainText("--since 2026-03-01 --until 2026-04-30");
  await expect(page.locator("#plan-commands")).toContainText("--counter '#NoBikeLanes'");
});

test("the translated pages set their language, link to the other languages and switch between them", async ({ page, isMobile }) => {
  for (const [prefix, lang, h1] of [["", "en", /Titus/], ["es/", "es", /Titus/], ["fr/", "fr", /Titus/]] as const) {
    await page.goto(prefix + "about/");
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("h1")).toHaveText(h1);
    for (const l of ["en", "es", "fr"]) {
      await expect(page.locator(`head link[rel=alternate][hreflang=${l}]`)).toHaveAttribute("href", new RegExp(`/${l === "en" ? "" : l + "/"}about/$`));
    }
    await expect(page.locator(".nav-lang [aria-current=true]")).toContainText(`(${lang.toUpperCase()})`);
  }
  await page.goto("about/");
  if (isMobile) await page.locator(".nav-toggle").click();
  else await page.locator(".lang-btn").click();
  await page.locator(".nav-lang a[hreflang=es]").click();
  await expect(page).toHaveURL(/\/es\/about\/$/);
  await expect(page.locator("label[for=cf-name]")).toHaveText("Tu nombre");
  if (isMobile) await page.locator(".nav-toggle").click();
  else await page.locator(".lang-btn").click();
  await page.locator(".nav-lang a[hreflang=fr]").click();
  await expect(page).toHaveURL(/\/fr\/about\/$/);
  await expect(page.locator("footer")).toContainText("Confidentialité");
});

test("pages that are only in English have no language switcher", async ({ page }) => {
  await page.goto("admin/comments/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".nav-lang")).toHaveCount(0);
  await expect(page.locator("head link[rel=alternate][hreflang]")).toHaveCount(0);
});

test("links on a Spanish page stay in Spanish where a translation exists", async ({ page }) => {
  await page.goto("es/");
  await expect(page.locator("footer a", { hasText: /^Privacidad$/ }).last()).toHaveAttribute("href", /\/es\/privacy\/$/);
  await expect(page.locator("footer a[href$='/blog/']").first()).toBeAttached();
});

test("the Spanish blog lists every post in Spanish and filters by tag", async ({ page }) => {
  await page.goto("es/blog/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  const rows = page.locator(".post-row");
  const total = await rows.count();
  // Every post has a Spanish version, so every row links to a Spanish page and none says it is in English.
  expect(total).toBe(readdirSync("src/content/blog-i18n/es").filter((f) => f.endsWith(".md") && !f.startsWith("_")).length);
  for (const href of await rows.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) expect(href).toMatch(/\/es\/blog\/[^/]+\/$/);
  await expect(page.locator(".post-english")).toHaveCount(0);
  const spanish = rows.filter({ hasText: "Cuando la IA entra en el laboratorio" });
  await expect(spanish).toHaveAttribute("href", /\/es\/blog\/when-ai-joins-the-laboratory\/$/);
  await expect(spanish.locator(".post-tag")).toHaveText(["IA"]);
  const story = rows.filter({ hasText: "El cuaderno de ejercicios" });
  await expect(story).toHaveAttribute("href", /\/es\/blog\/the-exercise-book\/$/);
  await expect(story).toContainText("Leer el cuento");
  // The tag keeps its English address name, so the filter survives a switch of language.
  await page.getByRole("tab", { name: "Investigación", exact: true }).click();
  await expect(page).toHaveURL(/\/es\/blog\/\?tag=research$/);
  const research = await page.locator('.post-row[data-tags~="research"]').count();
  expect(research).toBeGreaterThan(0);
  expect(research).toBeLessThan(total);
  await expect(rows.filter({ visible: true })).toHaveCount(research);
  // The switcher sits in the menu on a phone, so this follows its link directly.
  const toFrench = await page.locator(".nav-lang a[hreflang=fr]").first().getAttribute("href");
  expect(toFrench).toMatch(/\/fr\/blog\/\?tag=research$/);
  await page.goto(toFrench!);
  await expect(page.getByRole("tab", { name: "Recherche", exact: true })).toHaveAttribute("aria-selected", "true");
});

test("a French post shows its translation with French dates, tags and links", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("fr/blog/when-ai-joins-the-laboratory/");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.locator("h1")).toHaveText("Quand l'IA entre au laboratoire");
  await expect(page.locator(".byline")).toContainText("Par Titus Nyarko Nde");
  await expect(page.locator(".byline time")).toHaveText("29 novembre 2026");
  await expect(page.locator(".byline")).toContainText("min de lecture");
  await expect(page.locator(".eyebrow a.post-tag")).toHaveAttribute("href", /\/fr\/blog\/\?tag=ai$/);
  await expect(page.locator(".post-back")).toHaveAttribute("href", /\/fr\/blog\/$/);
  await expect(page.locator(".post-back")).toHaveText("Retour au blog ›");
  for (const l of ["en", "es", "fr"]) {
    await expect(page.locator(`head link[rel=alternate][hreflang=${l}]`)).toHaveAttribute("href", new RegExp(`/${l === "en" ? "" : l + "/"}blog/when-ai-joins-the-laboratory/$`));
  }
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent() || "{}");
  const posting = (ld["@graph"] || [ld]).find((n: any) => n["@type"] === "BlogPosting");
  expect(posting.inLanguage).toBe("fr");
  expect(posting.headline).toBe("Quand l'IA entre au laboratoire");
  // The older and newer links stay in French when those posts are translated too.
  await expect(page.locator(".post-nav a").first()).toHaveAttribute("href", /\/fr\/blog\/what-should-students-learn-when-ai-can-write-the-first-draft\/$/);
  const toEnglish = await page.locator(".nav-lang a[hreflang=en]").first().getAttribute("href");
  expect(toEnglish).toMatch(/\/titus-web\/blog\/when-ai-joins-the-laboratory\/$/);
  await page.goto(toEnglish!);
  await expect(page.locator("h1")).toHaveText("When AI joins the laboratory");
  expect(errors).toEqual([]);
});

test("translated posts load their pictures and link to other posts in the same language", async ({ page, request }) => {
  for (const lang of ["es", "fr"]) {
    for (const slug of ["sankofa-snake-is-out-on-the-web", "titus-humanizer-release"]) {
      await page.goto(`${lang}/blog/${slug}/`);
      const img = page.locator(".prose img").first();
      await expect(img).toBeVisible();
      expect((await request.get(await img.evaluate((e: HTMLImageElement) => e.currentSrc || e.src))).status()).toBe(200);
    }
    await page.goto(`${lang}/blog/tamale-climate-patterns-course-project/`);
    await expect(page.locator(".prose a[href*='what-31-years-of-rain-records-say-about-tamale']")).toHaveAttribute("href", "../what-31-years-of-rain-records-say-about-tamale/");
    await page.locator(".prose a[href*='what-31-years-of-rain-records-say-about-tamale']").click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/blog/what-31-years-of-rain-records-say-about-tamale/$`));
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  }
});

test("each language has its own RSS feed with the posts in that language", async ({ page, request }) => {
  const read = async (path: string) => { const r = await request.get(path); expect(r.status()).toBe(200); return r.text(); };
  const items = (xml: string) => xml.split("<item>").length - 1;
  const en = await read("rss.xml");
  const es = await read("es/rss.xml");
  const fr = await read("fr/rss.xml");
  const translated = readdirSync("src/content/blog-i18n/es").filter((f) => f.endsWith(".md") && !f.startsWith("_")).length;
  expect(items(es)).toBe(translated);
  expect(items(fr)).toBe(translated);
  expect(items(en)).toBe(translated);
  expect(es).toContain("<language>es-es</language>");
  expect(fr).toContain("<language>fr-fr</language>");
  expect(es).toContain("/es/blog/when-ai-joins-the-laboratory/");
  expect(fr).toContain("<title>Quand l&apos;IA entre au laboratoire</title>");
  await page.goto("fr/blog/");
  await expect(page.locator('head link[type="application/rss+xml"]')).toHaveAttribute("href", /\/fr\/rss\.xml$/);
});

// Like the other comment tests, this needs a build with SITE_HOST=cloudflare, and fakes /api/comments.
test("comments on a Spanish post speak Spanish and share the English post's thread", async ({ page }) => {
  const errors = collectErrors(page);
  const posted: any[] = [];
  await page.route(/\/api\/comments(\?.*)?$/, async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      posted.push(req.postDataJSON());
      return route.fulfill({ status: 202, contentType: "application/json", body: JSON.stringify({ status: "pending" }) });
    }
    expect(new URL(req.url()).searchParams.get("post")).toBe("when-ai-joins-the-laboratory");
    return route.fulfill({ contentType: "application/json", body: JSON.stringify({ total: 1, count: 2, comments: [
      { id: 1, name: "Ama", body: "Great read.", created: "2026-11-30T10:00:00.000Z", parent: null, author: false },
      { id: 2, name: "Titus Nyarko Nde", body: "Thank you, Ama.", created: "2026-11-30T11:00:00.000Z", parent: 1, author: true },
    ] }) });
  });
  await page.goto("es/blog/when-ai-joins-the-laboratory/");
  test.skip((await page.locator("#comments").count()) === 0, "built without SITE_HOST=cloudflare, so there's no comments section");
  await expect(page.locator("#comments-title")).toContainText("Comentarios");
  await expect(page.locator("#comment-1 .cm-replies .cm-badge")).toHaveText("Autor");
  await expect(page.locator("#comment-1 > .cm-meta time")).toHaveText("30 de noviembre de 2026");
  await expect(page.locator("#cm-agree a")).toHaveAttribute("href", /\/es\/terms\/#posting-rules$/);
  await page.click("#cm-send");
  await expect(page.locator("#cm-form-status")).toHaveText("Escribe tu nombre y un comentario.");
  await page.getByRole("button", { name: "Responder a Ama" }).click();
  await expect(page.locator("#cm-send")).toHaveText("Publicar la respuesta");
  await page.getByRole("button", { name: "Denunciar el comentario de Ama" }).click();
  await expect(page.locator(".cm-report legend")).toHaveText("¿Por qué denuncias este comentario?");
  expect(posted).toEqual([]);
  expect(errors).toEqual([]);
});

test("every page uses Titus's photo as the tab icon", async ({ page, request }) => {
  for (const path of ["", "about/", "blog/", "es/tools/", "fr/tools/sankofa-snake/"]) {
    await page.goto(path);
    const hrefs = await page.locator('head link[rel="icon"], head link[rel="apple-touch-icon"]').evaluateAll((els) => els.map((e) => (e as HTMLLinkElement).href));
    expect(hrefs.map((h) => new URL(h).pathname.split("/").pop())).toEqual(["favicon.ico", "icon-64.png", "apple-touch-icon.png"]);
    for (const href of hrefs) expect((await request.get(href)).status()).toBe(200);
  }
});

test("the transcript button opens and closes and looks the same afterwards on a phone and a laptop", async ({ page, isMobile }) => {
  await page.goto("tools/titus-humanizer/");
  const summary = page.locator("#transcript summary");
  const before = await summary.evaluate((e) => getComputedStyle(e).backgroundColor);
  if (isMobile) await summary.tap(); else await summary.click();
  await expect(page.locator("#transcript")).toHaveJSProperty("open", true);
  await expect(summary).toHaveText("Close the transcript");
  if (isMobile) await summary.tap(); else await summary.click();
  await expect(page.locator("#transcript")).toHaveJSProperty("open", false);
  await expect(summary).toHaveText("Read the transcript");
  // On a phone nothing hovers, so the button goes back to its outlined look once the tap ends.
  if (isMobile) {
    await page.waitForTimeout(300);
    expect(await summary.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(before);
  }
});

test("the Book a call page lists open times and sends a request", async ({ page }) => {
  await page.goto("book/");
  await expect(page.locator("h1")).toHaveText("Book a call");
  if (!(await page.locator("#bk-form").count())) {
    // Builds for GitHub Pages have no Worker, so the page links to the live site instead.
    await expect(page.locator('a[href="https://titusnyarkonde.com/book/"]').first()).toBeVisible();
    return;
  }
  const day = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
  const slot = new Date(`${day}T16:00:00Z`).toISOString();
  let sent: Record<string, unknown> | null = null;
  await page.route("**/api/booking/slots**", (r) => r.fulfill({ json: { timeZone: "America/Boise", length: 30, lengths: [15, 30, 45, 60], platforms: ["meet", "zoom"], days: [{ date: day, slots: [slot] }] } }));
  await page.route("**/api/booking/request", (r) => { sent = r.request().postDataJSON(); return r.fulfill({ status: 201, json: { status: "pending" } }); });
  await page.reload();
  // Times are always shown in Boise time, whatever the visitor's own time zone.
  await expect(page.locator("#bk-zone")).toHaveText(/^Times are in my time zone: America\/Boise \(Mountain (Standard|Daylight) Time\)\.$/);
  await page.locator(".bk-time").first().click();
  await expect(page.locator('.bk-platform[data-platform="teams"]')).toBeHidden();
  // Zoom comes first and is picked by default.
  await expect(page.locator(".bk-platform").first()).toHaveAttribute("data-platform", "zoom");
  await expect(page.locator('input[name="platform"][value="zoom"]')).toBeChecked();
  // Name, email and topic are required: sending with them empty marks all three and focuses the name.
  await page.locator("#bk-send").click();
  await expect(page.locator("#bk-form-status")).toContainText("Please add your name");
  for (const id of ["#bk-name", "#bk-email", "#bk-topic"]) await expect(page.locator(id)).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#bk-name")).toBeFocused();
  expect(sent).toBeNull();
  await page.fill("#bk-name", "Test Visitor");
  await page.fill("#bk-email", "visitor@example.com");
  await page.fill("#bk-topic", "A question about titus-humanizer");
  // Other people joining: one with an email, one whose email the visitor doesn't know.
  await page.locator("#bk-add-guest").click();
  await page.fill("#bk-guest-1-name", "Kofi Owusu");
  await page.fill("#bk-guest-1-email", "kofi@example.com");
  await page.locator("#bk-add-guest").click();
  await page.fill("#bk-guest-2-name", "Ama Mensah");
  await page.locator("#bk-guest-2-unknown").check();
  await expect(page.locator("#bk-guest-2-email")).toBeDisabled();
  await passCheck(page);
  await page.locator("#bk-send").click();
  await expect(page.locator("#bk-status")).toContainText("Your request is in");
  await expect(page.locator("#bk-form")).toBeHidden();
  expect(sent).toMatchObject({ start: slot, length: 30, platform: "zoom", name: "Test Visitor", email: "visitor@example.com", lang: "en", token: "test-token",
    guests: [{ name: "Kofi Owusu", email: "kofi@example.com" }, { name: "Ama Mensah", email: "" }] });
});

// The chat's Book a call link fills in the topic on the Book page.
test("the Book a call page takes a topic from the address", async ({ page }) => {
  await page.goto("book/?topic=" + encodeURIComponent("Hiring for a data science role"));
  test.skip((await page.locator("#bk-form").count()) === 0, "built without SITE_HOST=cloudflare, so there's no booking form");
  await expect(page.locator("#bk-topic")).toHaveValue("Hiring for a data science role");
});

// The chat window is built only for Cloudflare (SITE_HOST=cloudflare), where the Worker answers /api/chat.
// Here the Worker is faked.
test("the chat window answers, links site pages and offers to message Titus", async ({ page }) => {
  await page.goto("");
  test.skip((await page.locator("#chat").count()) === 0, "built without SITE_HOST=cloudflare, so there's no chat window");
  const asked: Record<string, any>[] = [];
  let message: Record<string, unknown> | null = null;
  await page.route("**/api/chat", async (r) => {
    const body = r.request().postDataJSON();
    asked.push(body);
    if (asked.length === 1) return r.fulfill({ json: { id: 7, answer: "You can book a call with Titus on /book/. Calls last up to an hour.", intent: "booking", answered: true, offerContact: false, source: "claude" } });
    return r.fulfill({ json: { id: 8, answer: "I don't know that one.", intent: "other", answered: false, offerContact: true, source: "backup" } });
  });
  await page.route("**/api/chat/message", (r) => { message = r.request().postDataJSON(); return r.fulfill({ json: { ok: true } }); });

  const toggle = page.locator("#chat-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(page.locator("#chat-panel")).toBeVisible();
  await expect(page.locator("#chat-input")).toBeFocused();
  await expect(page.locator("#chat-notice a")).toHaveAttribute("href", /\/privacy\/#chatbot$/);
  await expect(page.locator("#chat-log")).toContainText("Hi, I am Kojo.");

  await expect(page.locator("#chat-suggest button")).toHaveText(["What does Titus do?", "How do I book a call?", "What is titus-humanizer?", "What is titus-scraper?", "What is Sankofa Snake?", "Send Titus a message"]);
  await page.locator("#chat-suggest button").nth(1).click();
  const answer = page.locator(".chat-bot").filter({ hasText: "Calls last up to an hour" });
  await expect(answer).toBeVisible();
  await expect(answer.locator('a[href="/book/"]')).toHaveText("/book/");
  expect(asked[0]).toMatchObject({ question: "How do I book a call?", lang: "en", page: "/", history: [] });
  await expect(page.locator("#chat-suggest")).toBeHidden();

  await page.fill("#chat-input", "What is your favourite colour?");
  await page.keyboard.press("Enter");
  await expect(page.locator(".chat-offer")).toBeVisible();
  expect(asked[1].history).toEqual([{ q: "How do I book a call?", a: "You can book a call with Titus on /book/. Calls last up to an hour." }]);
  await page.locator(".chat-offer .chat-yes").click();
  const form = page.locator("#chat-message-form");
  await expect(form.locator("textarea")).toHaveValue("What is your favourite colour?");
  await form.locator('input[name="name"]').fill("Test Visitor");
  await form.locator('input[name="email"]').fill("visitor@example.com");
  await passCheck(page);
  await form.locator('button[type="submit"]').click();
  await expect(page.locator(".chat-note").filter({ hasText: "on its way to Titus" })).toBeVisible();
  expect(message).toMatchObject({ name: "Test Visitor", email: "visitor@example.com", message: "What is your favourite colour?", lang: "en", chatId: 8, token: "test-token" });

  await page.keyboard.press("Escape");
  await expect(page.locator("#chat-panel")).toBeHidden();
  await expect(toggle).toBeFocused();
});

test("the chat window offers the Book a call page with the topic, or the booking form inside the chat", async ({ page }) => {
  await page.goto("");
  test.skip((await page.locator("#chat").count()) === 0, "built without SITE_HOST=cloudflare, so there's no chat window");
  const day = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
  const slot = new Date(`${day}T16:00:00Z`).toISOString();
  let slotsAsked = 0;
  let sent: Record<string, unknown> | null = null;
  await page.route("**/api/booking/slots**", (r) => { slotsAsked += 1; return r.fulfill({ json: { timeZone: "America/Boise", length: 30, lengths: [15, 30, 45, 60], platforms: ["meet", "zoom"], days: [{ date: day, slots: [slot] }] } }); });
  await page.route("**/api/booking/request", (r) => { sent = r.request().postDataJSON(); return r.fulfill({ status: 201, json: { status: "pending" } }); });
  await page.route("**/api/chat", (r) => r.fulfill({ json: { id: 9, answer: "You can book a call with Titus.", intent: "booking", answered: true, offerContact: false, book: true, topic: "A data science role", source: "claude" } }));
  await page.reload();
  // The form inside the chat loads open times only when it opens.
  await page.waitForTimeout(300);
  expect(slotsAsked).toBe(0);

  await page.locator("#chat-toggle").click();
  await page.fill("#chat-input", "Can I talk with Titus about a data science role?");
  await page.keyboard.press("Enter");
  const choice = page.locator(".chat-book-offer");
  await expect(choice).toContainText("fill in the form here");
  await expect(choice.locator("a")).toHaveAttribute("href", "/book/?topic=A+data+science+role");
  // Neither choice starts filled in. Both are outlined pills like the site's other buttons.
  for (const el of [choice.locator("a"), choice.locator("button")]) {
    await expect(el).toHaveClass(/\bbtn\b/);
    expect(await el.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  }

  await choice.locator("button").click();
  await expect(page.locator("#chat-book")).toBeVisible();
  await expect(page.locator("#chat-log")).toBeHidden();
  await expect(page.locator("#chat-book-back")).toBeFocused();
  await expect(page.locator("#cbk-topic")).toHaveValue("A data science role");
  await page.locator("#cbk-days .bk-day").first().click();
  await page.locator("#cbk-times .bk-time").first().click();
  await expect(page.locator('#cbk-platforms input[value="zoom"]')).toBeChecked();
  await page.fill("#cbk-name", "Test Visitor");
  await page.fill("#cbk-email", "visitor@example.com");
  await passCheck(page);
  await page.locator("#cbk-send").click();
  await expect(page.locator("#cbk-status")).toContainText("Your request is in");
  expect(sent).toMatchObject({ start: slot, platform: "zoom", name: "Test Visitor", email: "visitor@example.com", topic: "A data science role", token: "test-token" });

  // Back to the conversation, with a note that the request went in.
  await page.locator("#chat-book-back").click();
  await expect(page.locator("#chat-book")).toBeHidden();
  await expect(page.locator("#chat-log")).toContainText("Your booking request is in.");
  await expect(page.locator("#chat-input")).toBeFocused();

  // After a page change the conversation comes back with the booking choice.
  await page.goto("about/");
  await page.locator("#chat-toggle").click();
  await expect(page.locator(".chat-book-offer a")).toHaveAttribute("href", "/book/?topic=A+data+science+role");
});

test("on a laptop or tablet the chat window can be made bigger or smaller, and keeps its size", async ({ page, isMobile }) => {
  await page.goto("");
  test.skip((await page.locator("#chat").count()) === 0, "built without SITE_HOST=cloudflare, so there's no chat window");
  await page.locator("#chat-toggle").click();
  const panel = page.locator("#chat-panel");
  const grip = page.locator("#chat-resize");
  if (isMobile) {
    await expect(grip).toBeHidden();
    return;
  }
  const before = (await panel.boundingBox())!;
  // Dragging the top-left corner up and to the left makes it bigger, and the right and bottom edges stay put.
  const g = (await grip.boundingBox())!;
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
  await page.mouse.down();
  await page.mouse.move(g.x - 100, g.y - 60, { steps: 5 });
  await page.mouse.up();
  const bigger = (await panel.boundingBox())!;
  expect(bigger.width).toBeGreaterThan(before.width + 80);
  expect(bigger.height).toBeGreaterThan(before.height + 40);
  expect(Math.abs(bigger.x + bigger.width - (before.x + before.width))).toBeLessThan(2);
  // The arrow keys make it smaller, and the size comes back on the next page.
  await grip.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  const smaller = (await panel.boundingBox())!;
  expect(smaller.width).toBeLessThan(bigger.width);
  expect(smaller.height).toBeLessThan(bigger.height);
  await page.goto("about/");
  await page.locator("#chat-toggle").click();
  expect(Math.round((await panel.boundingBox())!.width)).toBe(Math.round(smaller.width));
  // A double-click puts it back to the normal size.
  await grip.dblclick();
  expect(Math.round((await panel.boundingBox())!.width)).toBe(Math.round(before.width));
});

test("the chat window speaks the page's language and keeps the conversation between pages", async ({ page }) => {
  await page.goto("fr/");
  test.skip((await page.locator("#chat").count()) === 0, "built without SITE_HOST=cloudflare, so there's no chat window");
  await page.route("**/api/chat", (r) => r.fulfill({ json: { id: 3, answer: "Titus est data scientist. Voir /fr/about/.", intent: "about", answered: true, offerContact: false, source: "claude" } }));
  await expect(page.locator("#chat-toggle")).toHaveAttribute("aria-label", "Poser une question");
  await page.locator("#chat-toggle").click();
  await expect(page.locator("#chat-title")).toHaveText("Questions sur Titus et ce site");
  await page.fill("#chat-input", "Que fait Titus ?");
  await page.locator(".chat-send").click();
  await expect(page.locator('.chat-bot a[href="/fr/about/"]')).toBeVisible();

  await page.goto("fr/about/");
  await page.locator("#chat-toggle").click();
  await expect(page.locator(".chat-you")).toHaveText(/Que fait Titus/);
  await page.locator("#chat-restart").click();
  await expect(page.locator(".chat-you")).toHaveCount(0);
  await expect(page.locator("#chat-suggest")).toBeVisible();
});

test("the chat window drops a late answer after Start over and keeps the spam check on a reopened form", async ({ page }) => {
  await page.goto("");
  test.skip((await page.locator("#chat").count()) === 0, "built without SITE_HOST=cloudflare, so there's no chat window");
  let calls = 0;
  await page.route("**/api/chat", async (r) => {
    calls += 1;
    if (calls === 1) await new Promise((done) => setTimeout(done, 800));
    return r.fulfill({ json: { id: calls, answer: `Answer ${calls}.`, intent: "other", answered: false, offerContact: true } });
  });
  // This time the spam check script arrives late, after the first form is cancelled.
  await page.unroute(/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/);
  await page.route(/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/, async (route) => {
    await new Promise((done) => setTimeout(done, 800));
    return route.fulfill({ contentType: "text/javascript", body: `
      window.turnstile = { render(_el, opts) { opts.callback("late-token"); return "w1"; }, reset() {} };
      window[new URL(document.currentScript.src).searchParams.get("onload")]();` });
  });
  let message: Record<string, unknown> | null = null;
  await page.route("**/api/chat/message", (r) => { message = r.request().postDataJSON(); return r.fulfill({ json: { ok: true } }); });

  await page.locator("#chat-toggle").click();
  await page.fill("#chat-input", "First question");
  await page.keyboard.press("Enter");
  await page.locator("#chat-restart").click();
  await page.waitForTimeout(1200);
  await expect(page.locator(".chat-you")).toHaveCount(0);
  await expect(page.locator(".chat-bot").filter({ hasText: "Answer 1." })).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem("chat"))).toBe("[]");

  await page.fill("#chat-input", "Second question");
  await page.keyboard.press("Enter");
  await page.locator(".chat-offer .chat-yes").click();
  await page.locator("#chat-message-form button[type=button]").click();
  await page.fill("#chat-input", "Third question");
  await page.keyboard.press("Enter");
  await page.locator(".chat-offer .chat-yes").last().click();
  const form = page.locator("#chat-message-form");
  await form.locator('input[name="name"]').fill("Test Visitor");
  await form.locator('input[name="email"]').fill("visitor@example.com");
  await page.waitForTimeout(1000);
  await form.locator('button[type="submit"]').click();
  await expect(page.locator(".chat-note").filter({ hasText: "on its way to Titus" })).toBeVisible();
  expect(message).toMatchObject({ chatId: 3, token: "late-token" });
});

test("a visitor can mark a chat answer helpful, and the mark stays between pages", async ({ page }) => {
  await page.goto("");
  test.skip((await page.locator("#chat").count()) === 0, "built without SITE_HOST=cloudflare, so there's no chat window");
  const marks: Record<string, unknown>[] = [];
  await page.route("**/api/chat", (r) => r.fulfill({ json: { id: 11, feedbackKey: "a".repeat(32), answer: "Titus is a data scientist.", intent: "about", answered: true, offerContact: false, source: "claude" } }));
  await page.route("**/api/chat/feedback", (r) => { marks.push(r.request().postDataJSON()); return r.fulfill({ json: { ok: true } }); });
  await page.locator("#chat-toggle").click();
  await page.fill("#chat-input", "What does Titus do?");
  await page.keyboard.press("Enter");
  const rate = page.locator(".chat-rate");
  await expect(rate).toHaveAttribute("aria-label", "Was this helpful?");
  const yes = rate.getByRole("button", { name: "Yes" });
  const no = rate.getByRole("button", { name: "No" });
  await expect(yes).toHaveAttribute("aria-pressed", "false");
  await yes.click();
  await expect(yes).toHaveAttribute("aria-pressed", "true");
  await expect(rate.locator(".chat-rate-note")).toHaveText("Thanks. Titus will see this.");
  await no.click();
  await expect(no).toHaveAttribute("aria-pressed", "true");
  await expect(yes).toHaveAttribute("aria-pressed", "false");
  expect(marks).toEqual([{ id: 11, key: "a".repeat(32), helpful: true }, { id: 11, key: "a".repeat(32), helpful: false }]);

  await page.goto("about/");
  await page.locator("#chat-toggle").click();
  await expect(page.locator(".chat-rate").getByRole("button", { name: "No" })).toHaveAttribute("aria-pressed", "true");
  await page.locator(".chat-rate").getByRole("button", { name: "No" }).click();
  await expect(page.locator(".chat-rate").getByRole("button", { name: "No" })).toHaveAttribute("aria-pressed", "false");
  expect(marks[2]).toEqual({ id: 11, key: "a".repeat(32), helpful: null });
});

test("the chatbot review page lists, filters, exports and deletes saved questions", async ({ page }) => {
  let rows = [
    { id: 2, created: "2026-12-29T10:00:00.000Z", lang: "es", page: "/es/", question: "¿Cuánto cobras?", answer: "No hablo de salarios.", intent: "off_topic", answered: 0, source: "rules", helpful: 0, contacted: 0, cost: 0, error: null },
    { id: 1, created: "2026-12-29T09:00:00.000Z", lang: "en", page: "/book/", question: "How do I book a call?", answer: "Use /book/.", intent: "booking", answered: 1, source: "claude", helpful: 1, contacted: 0, cost: 0.0008, error: null },
  ];
  const gets: string[] = [];
  const deletes: number[][] = [];
  await page.route("**/api/chat/admin**", (route) => {
    const req = route.request();
    if (req.headers()["authorization"] !== "Bearer right-token") return route.fulfill({ status: 401, json: { error: "token" } });
    const url = new URL(req.url());
    if (req.method() === "POST") {
      const ids = req.postDataJSON().ids as number[];
      deletes.push(ids);
      rows = rows.filter((r) => !ids.includes(r.id));
      return route.fulfill({ json: { deleted: ids.length } });
    }
    if (url.searchParams.get("format") === "csv") {
      return route.fulfill({ body: "id,question\r\n1,How do I book a call?\r\n", headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="chatbot-2026-12-29.csv"' } });
    }
    gets.push(url.search);
    const shown = url.searchParams.get("show") === "unhelpful" ? rows.filter((r) => r.helpful === 0) : rows;
    return route.fulfill({ json: { rows: shown, next: null, total: shown.length, counts: { all_rows: rows.length, unanswered: 1, unhelpful: 1, helpful: 1, contacted: 0 }, spend: { month: "2026-12", usd: 0.42, calls: 121, limit: 10, chat: { usd: 0.12, calls: 120 }, humanize: { usd: 0.3, calls: 1 } }, intents: { booking: "Booking", off_topic: "Off-topic or abuse" } } });
  });
  await page.goto("admin/chats/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await page.fill("#chat-token", "wrong-token");
  await page.click("#chat-login button[type=submit]");
  await expect(page.locator("#chat-status")).toHaveText("That token doesn't match the one on the Worker.");
  await expect(page.locator("#chat-view")).toBeHidden();
  await page.fill("#chat-token", "right-token");
  await page.click("#chat-login button[type=submit]");
  await expect(page.locator("#chat-list .mod-item")).toHaveCount(2);
  await expect(page.locator("#chat-sum")).toContainText("$0.42 of the shared $10.00 limit. The chatbot and translations used $0.12 on 120 calls, and Humanize used $0.30 on 1 run.");
  await expect(page.locator("#chat-list .mod-item").first()).toContainText("Not helpful");
  await expect(page.locator("#chat-list .mod-item").first()).toContainText("Topic it never discusses");
  await expect(page.locator("#chat-intent option")).toHaveCount(3);

  await page.selectOption("#chat-show", "unhelpful");
  await page.locator("#chat-filters button[type=submit]").click();
  await expect(page.locator("#chat-list .mod-item")).toHaveCount(1);
  expect(gets.at(-1)).toBe("?show=unhelpful");

  const download = page.waitForEvent("download");
  await page.click("#chat-csv");
  expect((await download).suggestedFilename()).toBe("chatbot-2026-12-29.csv");

  await page.locator("#chat-list input[type=checkbox]").first().check();
  const del = page.locator("#chat-delete");
  await expect(del).toHaveText("Delete selected (1)");
  await del.click();
  await expect(del).toHaveText("Delete 1 for good");
  expect(deletes).toEqual([]);
  await del.click();
  await expect(page.locator("#chat-status")).toHaveText("Deleted 1.");
  expect(deletes).toEqual([[2]]);
  await expect(page.locator("#chat-empty")).toBeVisible();
});

test("the home page has mission and vision in each language", async ({ page }) => {
  for (const [path, title] of [["", "Mission and vision"], ["es/", "Misión y visión"], ["fr/", "Mission et vision"]]) {
    await page.goto(path);
    const section = page.locator("#mission");
    await expect(section.locator("h2")).toHaveText(title);
    await expect(section.locator(".card")).toHaveCount(2);
    // It sits between the introduction and the tools.
    expect(await page.evaluate(() => {
      const ids = [...document.querySelectorAll("main section")].map((s) => s.id);
      return ids.indexOf("mission") < ids.indexOf("work");
    })).toBe(true);
  }
});

test("the admin pages translate a comment and a saved chat into English", async ({ page }) => {
  const errors = collectErrors(page);
  const sent: any[] = [];
  await page.route(/\/api\/admin\/translate$/, async (route) => {
    const req = route.request();
    expect(req.headers()["authorization"]).toBe("Bearer right-token");
    const body = req.postDataJSON();
    sent.push(body.texts);
    const english: Record<string, [string, string]> = {
      "Me encantó la historia.": ["Spanish", "I loved the story."],
      "¿Qué hace Titus?": ["Spanish", "What does Titus do?"],
      "Titus es científico de datos.": ["Spanish", "Titus is a data scientist."],
      "Great story.": ["English", "Great story."],
    };
    return route.fulfill({ json: { translations: body.texts.map((t: string) => ({ from: english[t][0], english: english[t][1] })) } });
  });
  await page.route(/\/api\/comments\/admin$/, (route) => route.fulfill({ json: { comments: [
    { id: 1, post: "the-exercise-book", name: "Ana", body: "Me encantó la historia.", status: "approved", created: "2026-11-12T10:00:00.000Z", parent: null, parentName: null, author: false },
    { id: 2, post: "the-exercise-book", name: "Kofi", body: "Great story.", status: "approved", created: "2026-11-12T11:00:00.000Z", parent: null, parentName: null, author: false },
  ] } }));
  await page.goto("admin/comments/");
  await page.fill("#mod-token", "right-token");
  await page.click("#mod-login button[type=submit]");
  const ana = page.locator(".mod-item", { hasText: "Me encantó" });
  await ana.getByRole("button", { name: "Translate to English" }).click();
  await expect(ana.locator(".mod-trans")).toHaveText("From Spanish: I loved the story.");
  const kofi = page.locator(".mod-item", { hasText: "Great story." });
  await kofi.getByRole("button", { name: "Translate to English" }).click();
  await expect(kofi.locator(".mod-trans")).toHaveText("This is already in English.");

  await page.route(/\/api\/chat\/admin(\?.*)?$/, (route) => route.fulfill({ json: {
    rows: [{ id: 5, created: "2026-12-01T10:00:00.000Z", lang: "es", page: "/es/", question: "¿Qué hace Titus?", answer: "Titus es científico de datos.", intent: "about", answered: 1, source: "claude", helpful: null, contacted: 0, cost: 0.001, error: null }],
    counts: {}, spend: { usd: 0.5, limit: 10 }, more: false,
  } }));
  await page.goto("admin/chats/");
  test.skip((await page.locator("#chat-login").count()) === 0, "no chat review page in this build");
  await page.fill("#chat-token", "right-token");
  await page.click("#chat-login button[type=submit]");
  const row = page.locator("#chat-list .mod-item").first();
  await row.getByRole("button", { name: "Translate to English" }).click();
  await expect(row.locator(".mod-trans p")).toHaveText(["Question, from Spanish: What does Titus do?", "Answer, from Spanish: Titus is a data scientist."]);
  // The click doesn't tick the row's delete box.
  await expect(row.locator("input[type=checkbox]")).not.toBeChecked();
  expect(sent).toEqual([["Me encantó la historia."], ["Great story."], ["¿Qué hace Titus?", "Titus es científico de datos."]]);
  expect(errors).toEqual([]);
});

test("the reply box translates Titus's reply and can post the English under it", async ({ page }) => {
  const errors = collectErrors(page);
  const posted: any[] = [];
  const asked: any[] = [];
  await page.route(/\/api\/admin\/translate$/, async (route) => {
    const body = route.request().postDataJSON();
    asked.push(body);
    return route.fulfill({ json: { translations: [{ from: "English", english: body.to === "fr" ? "Merci, Jean." : "Gracias, Ana." }] } });
  });
  await page.route(/\/api\/comments\/admin$/, async (route) => {
    if (route.request().method() === "POST") { posted.push(route.request().postDataJSON()); return route.fulfill({ json: { ok: true } }); }
    return route.fulfill({ json: { comments: [
      { id: 1, post: "the-exercise-book", name: "Ana", body: "Me encantó la historia, gracias.", status: "approved", created: "2026-11-12T10:00:00.000Z", parent: null, parentName: null, author: false },
      { id: 2, post: "the-exercise-book", name: "Jean", body: "J'ai adoré, merci pour cette histoire.", status: "approved", created: "2026-11-12T11:00:00.000Z", parent: null, parentName: null, author: false },
    ] } });
  });
  await page.goto("admin/comments/");
  await page.fill("#mod-token", "right-token");
  await page.click("#mod-login button[type=submit]");
  // The language menu starts on the comment's language.
  await page.locator(".mod-item", { hasText: "J'ai adoré" }).getByRole("button", { name: "Reply", exact: true }).click();
  await expect(page.locator("#mod-reply-lang-2")).toHaveValue("fr");
  await page.locator(".mod-item", { hasText: "J'ai adoré" }).getByRole("button", { name: "Cancel" }).click();

  const ana = page.locator(".mod-item", { hasText: "Me encantó" });
  await ana.getByRole("button", { name: "Reply", exact: true }).click();
  await expect(page.locator("#mod-reply-lang-1")).toHaveValue("es");
  await page.fill("#mod-reply-1", "Thank you, Ana.");
  await ana.getByRole("button", { name: "Translate my reply" }).click();
  await expect(page.locator("#mod-reply-1")).toHaveValue("Gracias, Ana.");
  await expect(ana.locator(".mod-reply .mod-trans")).toContainText("Your English: Thank you, Ana.");
  await ana.getByRole("button", { name: "Post reply" }).click();
  await expect(page.locator("#mod-status")).toHaveText("Reply posted.");
  expect(asked).toEqual([{ texts: ["Thank you, Ana."], to: "es" }]);
  expect(posted[0]).toMatchObject({ action: "reply", id: 1, body: "Gracias, Ana.\n\nIn English: Thank you, Ana." });
  expect(errors).toEqual([]);
});

test("the tool cards on the Tools page have a gap between them", async ({ page }) => {
  await page.goto("tools/");
  const boxes = await page.locator(".tool-feature").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
  expect(boxes.length).toBeGreaterThan(1);
  for (let i = 1; i < boxes.length; i++) expect(boxes[i].top - boxes[i - 1].bottom).toBeGreaterThanOrEqual(16);
});

test("the language button opens a panel with the three languages and closes again", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones list the languages inside the menu");
  await page.goto("es/about/");
  const btn = page.locator(".lang-btn");
  const panel = page.locator("#lang-panel");
  await expect(btn).toHaveText("ES");
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".lang-opt")).toHaveText(["English (EN)", "Español (ES)", "Français (FR)"]);
  await expect(panel.locator(".lang-opt[aria-current=true]")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(btn).toBeFocused();
  await btn.click();
  await page.locator("h1").click();
  await expect(panel).toBeHidden();
});

test("search opens from the menu, lists Quick links and finds pages as you type", async ({ page, isMobile }) => {
  const errors = collectErrors(page);
  await page.goto("about/");
  const button = page.locator(isMobile ? ".nav-search-phone .search-btn" : ".nav-search-wide .search-btn");
  const panel = page.locator("#search-panel");
  const input = page.locator("#search-input");
  await expect(panel).toBeHidden();
  await button.click();
  await expect(panel).toBeVisible();
  await expect(input).toBeFocused();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(panel.locator(".search-quick a")).toHaveText(["Book a call", "Try the Checker", "Play Sankofa Snake", "Latest blog post", "Write to me", "How to use titus-scraper", "Write a cluster job script", "About Titus", "Professional profiles", "Titus's Experience"]);
  await input.fill("Sankofa");
  const results = panel.locator(".search-results a");
  await expect(results.first()).toBeVisible();
  await expect(panel.locator(".search-quick")).toBeHidden();
  expect(await results.count()).toBeLessThanOrEqual(8);
  expect(await results.evaluateAll((els) => els.map((e) => e.getAttribute("href")))).toContainEqual(expect.stringMatching(/\/tools\/sankofa-snake\/$/));
  await expect(panel.locator(".search-results mark").first()).toBeVisible();
  // The arrow keys move from the box to the results and back.
  await input.press("ArrowDown");
  await expect(results.first()).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(input).toBeFocused();
  await input.fill("zzqxwvnotaword");
  await expect(panel.locator(".search-status")).toContainText("No results for");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();
  expect(errors).toEqual([]);
});

test("search finds pages in the page's own language and leaves out the play screen", async ({ page }) => {
  await page.goto("fr/");
  await page.locator(".search-btn:visible").click();
  await page.locator("#search-input").fill("serpent");
  const results = page.locator("#search-panel .search-results a");
  await expect(results.first()).toBeVisible();
  for (const href of await results.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/\/fr\//);
    expect(href).not.toMatch(/\/play\/$/);
  }
  await page.goto("tools/sankofa-snake/play/");
  await expect(page.locator("main[data-pagefind-body]")).toHaveCount(0);
  await page.goto("admin/comments/");
  await expect(page.locator("main[data-pagefind-body]")).toHaveCount(0);
});

test("Enter right after typing opens a search result, and Tab past the panel closes it", async ({ page, isMobile }) => {
  await page.goto("about/");
  await page.locator(isMobile ? ".nav-search-phone .search-btn" : ".nav-search-wide .search-btn").click();
  const input = page.locator("#search-input");
  await input.fill("Sankofa");
  await input.press("Enter");
  await expect(page).not.toHaveURL(/\/book\/$/);
  await expect(page).toHaveURL(/sankofa/);
  await page.goto("about/");
  await page.locator(isMobile ? ".nav-search-phone .search-btn" : ".nav-search-wide .search-btn").click();
  const quick = page.locator("#search-panel .search-quick a");
  await quick.last().focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("#search-panel")).toBeHidden();
});

test("on a laptop, each tool's first tab starts directly under Tools", async ({ page, isMobile }) => {
  test.skip(isMobile, "the top menu folds into the menu button on phones");
  const textLeft = (sel: string) => page.locator(sel).first().evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().left); });
  for (const path of ["tools/titus-humanizer/checker/", "tools/titus-scraper/", "tools/sankofa-snake/", "es/tools/titus-humanizer/"]) {
    await page.goto(path);
    await expect(page.locator(".subnav-right")).toHaveClass(/aligned/);
    expect(Math.abs((await textLeft(".subnav-links a")) - (await textLeft(".nav-tools-link")))).toBeLessThanOrEqual(1);
  }
});

// The Checker's Humanize panel is built only for Cloudflare (SITE_HOST=cloudflare), where the Worker answers
// /api/humanize. Here the API is faked: it streams JSON lines like the Worker, so no test spends anything.
const humanizeReply = (chunks: string[], end: object = { t: "done", id: 1, stop: "end_turn" }) =>
  [...chunks.map((v) => JSON.stringify({ t: "text", v })), JSON.stringify(end)].join("\n") + "\n";

async function openHumanize(page: Page, text: string) {
  await page.goto("tools/titus-humanizer/checker/");
  const panel = page.locator("#hz");
  test.skip((await panel.count()) === 0, "built without SITE_HOST=cloudflare, so there's no Humanize panel");
  await page.fill("#input", text);
  await panel.hover();
  await page.locator("#hz-mode").focus();
  await passCheck(page);
}

const HZ_TEXT = "This groundbreaking onboarding checklist seamlessly empowers every new hire to navigate their first week with confidence and clarity.";

test("Humanize streams a light edit, shows notes, copies it and marks the changes", async ({ page }) => {
  test.setTimeout(180_000);
  const errors = collectErrors(page);
  const sent: any[] = [];
  await page.route(/\/api\/humanize$/, (route) => {
    sent.push(route.request().postDataJSON());
    route.fulfill({ contentType: "application/x-ndjson", body: humanizeReply(["The onboarding checklist helps ", "each new hire through their first week.", "\n===NOTES===\nLight edit."]) });
  });
  await openHumanize(page, HZ_TEXT);
  await expect(page.locator("#hz-full-row")).toBeVisible();
  await expect(page.locator("#hz-target")).toBeHidden();
  await page.click("#hz-go");
  await expect(page.locator("#hz-text")).toHaveText("The onboarding checklist helps each new hire through their first week.");
  await expect(page.locator("#hz-notes-text")).toHaveText("Light edit.");
  expect(sent[0]).toMatchObject({ text: HZ_TEXT, mode: "default", options: { full: false }, lang: "en", token: "test-token" });
  await expect(page.locator("#hz-copy")).toBeVisible();
  await page.click("#hz-diff-btn");
  await expect(page.locator("#hz-diff del").first()).toBeVisible();
  await expect(page.locator("#hz-diff ins").first()).toBeVisible();
  await expect(page.locator("#hz-diff-btn")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#hz-compare")).toBeVisible({ timeout: 150_000 });
  await expect(page.locator("#hz-report")).toContainText(/score/i);
  expect(errors).toEqual([]);
});

test("Humanize sends the target length and shows the result's length", async ({ page }) => {
  const sent: any[] = [];
  await page.route(/\/api\/humanize$/, (route) => {
    sent.push(route.request().postDataJSON());
    route.fulfill({ contentType: "application/x-ndjson", body: humanizeReply(["Short and plain."]) });
  });
  await openHumanize(page, HZ_TEXT);
  await page.selectOption("#hz-mode", "target");
  await expect(page.locator("#hz-target")).toBeVisible();
  await expect(page.locator("#hz-full-row")).toBeHidden();
  await page.fill("#hz-length", "40");
  await page.selectOption("#hz-unit", "characters");
  await page.selectOption("#hz-bound", "exact");
  await page.click("#hz-go");
  await expect(page.locator("#hz-length-line")).toHaveText("The result has 3 words and 16 characters.");
  expect(sent[0]).toMatchObject({ mode: "target", options: { length: 40, unit: "characters", exact: true } });
});

test("Humanize shows a review as text without a Show changes button", async ({ page }) => {
  await page.route(/\/api\/humanize$/, (route) => route.fulfill({ contentType: "application/x-ndjson", body: humanizeReply(["**groundbreaking**: promotional. Try <new>."]) }));
  await openHumanize(page, HZ_TEXT);
  await page.selectOption("#hz-mode", "review");
  await page.click("#hz-go");
  await expect(page.locator("#hz-out-title")).toHaveText("Review");
  await expect(page.locator("#hz-text strong")).toHaveText("groundbreaking");
  await expect(page.locator("#hz-text")).toContainText("Try <new>.");
  await expect(page.locator("#hz-diff-btn")).toBeHidden();
  await expect(page.locator("#hz-compare")).toBeHidden();
});

test("Humanize explains the daily limit and a failed run, with a link to Rewrite", async ({ page }) => {
  let answer = { status: 429, contentType: "application/json", body: '{"error":"daily","max":5}' };
  await page.route(/\/api\/humanize$/, (route) => route.fulfill(answer));
  await openHumanize(page, HZ_TEXT);
  await page.click("#hz-go");
  await expect(page.locator("#hz-text .hz-error")).toContainText("You've used today's 5 runs");
  await expect(page.locator("#hz-text .hz-error a")).toHaveAttribute("href", /\/tools\/titus-humanizer\/rewrite\/$/);
  answer = { status: 200, contentType: "application/x-ndjson", body: humanizeReply(["Half a "], { t: "error", error: "claude" }) };
  await page.click("#hz-go");
  await expect(page.locator("#hz-text .hz-error")).toContainText("The run stopped before it finished");
  await expect(page.locator("#hz-copy")).toBeHidden();
});

test("the word rarity check runs in the browser and sends nothing", async ({ page }) => {
  test.setTimeout(180_000);
  let calls = 0;
  await page.route(/\/api\/humanize$/, (route) => { calls++; route.abort(); });
  await openHumanize(page, "The meticulous committee will delve into the multifaceted tapestry of policy.");
  await page.selectOption("#hz-mode", "rarity");
  await expect(page.locator("#hz-note")).toBeHidden();
  await page.click("#hz-go");
  await expect(page.locator("#hz-report")).toContainText("Rare-word share", { timeout: 150_000 });
  await expect(page.locator("#hz-out-title")).toHaveText("Word rarity");
  expect(calls).toBe(0);
});

test("the Spanish Humanize panel speaks Spanish", async ({ page }) => {
  await page.goto("es/tools/titus-humanizer/checker/");
  test.skip((await page.locator("#hz").count()) === 0, "built without SITE_HOST=cloudflare, so there's no Humanize panel");
  await expect(page.locator("#hz-go")).toHaveText("Humanizar");
  await expect(page.locator("#hz-mode option[value=paraphrase]")).toHaveText("Paráfrasis");
  await expect(page.locator("#hz-note a")).toHaveAttribute("href", /\/es\/privacy\/#humanize$/);
});

test("Humanize says the run failed when the stream breaks partway", async ({ page }) => {
  await openHumanize(page, HZ_TEXT);
  // A stream that sends one line and then drops, which page.route can't fake.
  await page.evaluate(() => {
    const real = window.fetch;
    window.fetch = (u, i) => String(u).includes("/api/humanize")
      ? Promise.resolve(new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('{"t":"text","v":"Half a "}\n')); setTimeout(() => c.error(new Error("reset")), 50); } }), { headers: { "Content-Type": "application/x-ndjson" } }))
      : real(u, i);
  });
  await page.click("#hz-go");
  await expect(page.locator("#hz-text .hz-error")).toContainText("The run stopped before it finished");
  await expect(page.locator("#hz-copy")).toBeHidden();
});

test("Send Titus a message offers the message form in the chat with outlined pills", async ({ page, isMobile }) => {
  await page.goto("");
  test.skip((await page.locator("#chat").count()) === 0, "built without SITE_HOST=cloudflare, so there's no chat window");
  let asked = 0;
  await page.route("**/api/chat", (r) => { asked++; return r.fulfill({ json: {} }); });
  await page.locator("#chat-toggle").click();
  await page.locator("#chat-suggest button", { hasText: "Send Titus a message" }).click();
  const offer = page.locator(".chat-offer");
  await expect(offer).toContainText("Would you like to fill in the message form here?");
  await expect(offer.locator("a")).toHaveAttribute("href", /\/about\/#contact$/);
  // Neither pill starts filled. Both are outlined and fill in blue on hover where there's a mouse.
  const yes = offer.locator(".chat-yes");
  const no = offer.locator(".chat-no");
  const look = (l: typeof yes) => l.evaluate((el) => { const c = getComputedStyle(el); return [c.backgroundColor, c.boxShadow]; });
  expect(await look(yes)).toEqual(await look(no));
  expect((await look(yes))[0]).toBe("rgba(0, 0, 0, 0)");
  if (!isMobile) {
    await yes.hover();
    await expect.poll(async () => (await look(yes))[0]).not.toBe("rgba(0, 0, 0, 0)");
  }
  await yes.click();
  const form = page.locator("#chat-message-form");
  await expect(form.locator("textarea")).toHaveValue("");
  const go = form.locator(".chat-yes");
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await look(go))[0]).toBe("rgba(0, 0, 0, 0)");
  expect(await look(go)).toEqual(await look(form.locator(".chat-no")));
  expect((await look(go))[0]).toBe("rgba(0, 0, 0, 0)");
  expect(asked).toBe(0);
});

test("Rewrite lists every suggested model, starts on Gemini, and takes another model by name", async ({ page }) => {
  await page.goto("tools/titus-humanizer/rewrite/");
  const pick = page.locator("#model-pick");
  await expect(page.locator('#providers button[data-p="gemini"]')).toHaveAttribute("aria-pressed", "true");
  await expect(pick.locator("option")).toHaveText(["gemini-3.8-flash", "gemini-3.5-flash-lite", "Another model"]);
  await expect(pick).toHaveValue("gemini-3.8-flash");
  await expect(page.locator("#model")).toBeHidden();
  await pick.selectOption("gemini-3.5-flash-lite");
  await expect(page.locator("#model")).toHaveValue("gemini-3.5-flash-lite");
  await page.locator('#providers button[data-p="anthropic"]').click();
  await expect(pick.locator("option")).toHaveText(["claude-sonnet-5-5", "claude-opus-5-5", "claude-haiku-5-5", "Another model"]);
  await pick.selectOption("__other");
  const other = page.locator("#model");
  await expect(other).toBeVisible();
  await other.fill("claude-sonnet-5-6");
  await other.blur();
  // The choice is kept for the next visit, including a typed one.
  await page.reload();
  await page.locator('#providers button[data-p="anthropic"]').click();
  await expect(pick).toHaveValue("__other");
  await expect(other).toHaveValue("claude-sonnet-5-6");
  await page.locator('#providers button[data-p="gemini"]').click();
  await expect(pick).toHaveValue("gemini-3.5-flash-lite");
});

test("Job Script Helper writes a script and sends an explained script back to the form", async ({ page }) => {
  await page.route(/\/api\/comments/, (r) => r.fulfill({ contentType: "application/json", body: '{"comments":[]}' }));
  const errors = collectErrors(page);
  await page.goto("tools/job-script-helper/write/");
  await expect(page.locator("#script")).toContainText("#SBATCH --job-name=my-job");
  await expect(page.locator("#cluster")).toHaveValue("generic");
  expect(await page.locator("#cluster").evaluate((el) => getComputedStyle(el).backgroundImage)).toContain("linear-gradient");
  await page.selectOption("#cluster", "borah");
  await page.fill("[name=gpus]", "1");
  await expect(page.locator(".preview-sticky")).toContainText("but bsudfq has no GPUs");
  await page.goto("fr/tools/job-script-helper/explain/");
  await page.click("#explain-example");
  await page.click("#explain-edit");
  await expect(page).toHaveURL(/\/tools\/job-script-helper\/write\/#s=/);
  await expect(page.locator("#script")).toContainText("--job-name=analysis");
  expect(errors).toEqual([]);
});

test("Job Script Helper clusters page lists every preset", async ({ page }) => {
  await page.goto("tools/job-script-helper/clusters/");
  await expect(page.locator(".jsh-table tbody tr")).toHaveCount(14);
});

test("Job Script Helper is on the Tools page, in the footer, in search and on the site map", async ({ page }) => {
  await page.goto("tools/");
  const card = page.locator(".tool-feature", { hasText: "Job Script Helper" });
  await expect(card.locator("a.btn").first()).toHaveAttribute("href", /\/tools\/job-script-helper\/write\/$/);
  const col = page.locator(".footer-col", { has: page.locator("summary", { hasText: "Job Script Helper" }) });
  await expect(col.locator("a")).toHaveText(["Overview", "Write a script", "Explain my script", "Clusters"]);
  await page.goto("site-map/");
  await expect(page.locator("h2", { hasText: "Job Script Helper" })).toBeVisible();
  await expect(page.locator('main a[href$="/tools/job-script-helper/clusters/"]')).toHaveText("Cluster presets");
  await page.goto("fr/privacy/");
  await expect(page.locator("#job-script-helper")).toBeVisible();
});

test("Job Script Helper buttons and module pills start as blue outlines and fill on hover", async ({ page }) => {
  await page.goto("tools/job-script-helper/write/");
  await page.locator("#cluster").selectOption("borah");
  const pills = page.locator(".jsh .btn:visible, .jsh .chip:visible");
  expect(await pills.count()).toBeGreaterThan(3);
  for (const bg of await pills.evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor))) {
    expect(bg).toBe("rgba(0, 0, 0, 0)");
  }
  const copy = page.locator("#copy");
  await copy.hover();
  await expect.poll(() => copy.evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
});

test("cards rise on hover and arrow links get an underline", async ({ page, isMobile }) => {
  test.skip(isMobile, "hover only");
  await page.goto("blog/");
  const card = page.locator("a.card.post-row").first();
  await card.scrollIntoViewIfNeeded();
  const box = await card.boundingBox();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await expect.poll(() => card.evaluate((el) => getComputedStyle(el).translate)).not.toBe("none");
  await expect(card.locator(".link-arrow")).toHaveCSS("text-decoration-line", "underline");
  await page.goto("experience/");
  const details = page.locator(".role-more summary").first();
  await details.hover();
  await expect(details).toHaveCSS("text-decoration-line", "underline");
  for (const [path, sel] of [["tools/titus-humanizer/any-chatbot/", ".copy-card"], ["tools/titus-humanizer/", ".ba-after"]]) {
    await page.goto(path);
    const c = page.locator(sel).first();
    await c.scrollIntoViewIfNeeded();
    const b = await c.boundingBox();
    await page.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2);
    await expect.poll(() => c.evaluate((el) => getComputedStyle(el).translate)).not.toBe("none");
  }
});

test("the blog lists posts three to a row and About lists six areas of work", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop layout");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("blog/");
  const cols = await page.locator("#posts").evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(cols).toBe(3);
  await page.goto("about/");
  await expect(page.locator("#focus .card")).toHaveCount(6);
  await expect(page.locator("#focus .link-arrow")).toHaveCount(5);
});

test("the Tools menu Overview matches the tool names and the scraper names both assistants", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop menu");
  await page.goto("tools/titus-scraper/sources/");
  const size = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).fontSize);
  expect(await size(".tools-overview")).toBe(await size(".tools-head"));
  await expect(page.locator(".ostat-read").first()).toHaveText("Read by Titus");
  await page.goto("tools/titus-scraper/how-to-use/");
  await expect(page.locator("main")).toContainText("Ask Claude or ChatGPT");
});

test("the logo has a gold ring that turns blue on the home page", async ({ page }) => {
  const ring = async () => page.locator("a.brand").evaluate((el) => getComputedStyle(el).boxShadow);
  await page.goto("about/");
  const gold = await ring();
  expect(gold).toContain("rgb(201, 162, 58)");
  await page.goto("");
  await expect(page.locator("a.brand")).toHaveAttribute("aria-current", "page");
  const home = await ring();
  expect(home).not.toContain("rgb(201, 162, 58)");
});

test("the menu shows the logo mark and the browser icon is the logo", async ({ page, request }) => {
  await page.goto("");
  const mark = page.locator("a.brand img");
  await expect(mark).toHaveAttribute("src", /\/images\/logo-mark\.png$/);
  expect(await mark.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(96);
  await expect(page.locator("a.brand")).not.toHaveText("TN");
  const icon = await request.get("favicon.ico");
  expect(icon.ok()).toBe(true);
});

test("the appearance button follows the device, then keeps Light or Dark on every page", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("");
  const root = page.locator("html");
  await expect(root).not.toHaveAttribute("data-theme", /./);
  const menu = page.locator(".nav-theme");
  if (await page.locator(".theme-btn").isVisible()) await page.click(".theme-btn");
  else await page.click(".nav-toggle");
  await expect(menu.locator('.theme-opt[data-theme-choice="system"]')).toHaveAttribute("aria-pressed", "true");
  await menu.locator('.theme-opt[data-theme-choice="dark"]').click();
  await expect(root).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(0, 0, 0)");
  await page.goto("es/about/");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(page.locator('.nav-theme .theme-opt[data-theme-choice="dark"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".nav-theme .lang-title")).toHaveText("Apariencia");
  if (await page.locator(".theme-btn").isVisible()) await page.click(".theme-btn");
  else await page.click(".nav-toggle");
  await page.locator('.nav-theme .theme-opt[data-theme-choice="system"]').click();
  await expect(root).not.toHaveAttribute("data-theme", /./);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
});
