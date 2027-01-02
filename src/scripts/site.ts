// Shared behavior for every page: sticky nav, phone menus, footer columns, scroll reveal and copy buttons.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function toast(message: string) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  window.clearTimeout((el as any)._t);
  (el as any)._t = window.setTimeout(() => el.classList.remove("show"), 1800);
}

const COPIED: Record<string, string> = { en: "Copied", es: "Copiado", fr: "Copié" };
export async function copyText(text: string, label = COPIED[document.documentElement.lang] || "Copied") {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  toast(label);
}

function revealOnScroll() {
  const items = document.querySelectorAll<HTMLElement>(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
}

// The phone menu: a full-screen panel. While it's open, the page behind it can't scroll or take focus,
// Tab cycles inside the menu, and Escape, a link or a switch to the desktop layout closes it.
// It shares its focus handling with the Tools panel, which is a second screen inside it.
function nav() {
  const navEl = document.getElementById("nav");
  const toggle = navEl?.querySelector<HTMLButtonElement>(".nav-toggle");
  const list = document.getElementById("nav-links");
  if (!navEl || !toggle || !list) return;
  const phone = window.matchMedia("(max-width: 834px)");
  const tools = toolsMenu(navEl, phone);
  const behind = () => [...document.body.children].filter((el) => el !== navEl && !el.contains(navEl) && el.tagName !== "SCRIPT") as HTMLElement[];
  const shown = (el: HTMLElement) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden" && !el.closest("[inert]");
  const links = () => [...list.querySelectorAll<HTMLElement>("a, button")].filter(shown);

  function setOpen(open: boolean, restoreFocus = true) {
    if (!open) tools?.close(false);
    navEl!.classList.toggle("open", open);
    document.documentElement.classList.toggle("menu-open", open);
    toggle!.setAttribute("aria-expanded", String(open));
    toggle!.setAttribute("aria-label", open ? (toggle!.dataset.closeLabel || "Close menu") : (toggle!.dataset.openLabel || "Open menu"));
    behind().forEach((el) => { el.inert = open; });
    if (open) links()[0]?.focus();
    else if (restoreFocus) toggle!.focus();
  }
  toggle.addEventListener("click", () => setOpen(!navEl.classList.contains("open")));
  list.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement).closest("a");
    if (a && !a.classList.contains("nav-tools-link") && navEl.classList.contains("open")) setOpen(false, false);
  });
  document.addEventListener("keydown", (e) => {
    if (!navEl.classList.contains("open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (tools?.isOpen()) tools.close(true); else setOpen(false);
      return;
    }
    if (e.key !== "Tab") return;
    const items = [toggle, ...links()];
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  phone.addEventListener("change", () => { if (!phone.matches && navEl.classList.contains("open")) setOpen(false, false); });
}

// The Tools panel. On a laptop it opens when the pointer rests on Tools for a fifth of a second, and
// closes when the pointer leaves, on Escape, or on a click outside. A tap or Enter on Tools opens it, and
// a second one goes to the Overview. The down arrow opens it too. In the phone menu, Tools slides in the
// panel as a second screen, and its Back button returns to the menu.
function toolsMenu(navEl: HTMLElement, phone: MediaQueryList) {
  const item = navEl.querySelector<HTMLElement>(".nav-tools");
  const trigger = item?.querySelector<HTMLAnchorElement>(".nav-tools-link");
  const panel = document.getElementById("tools-panel");
  const back = panel?.querySelector<HTMLButtonElement>(".tools-back");
  const scrim = document.querySelector<HTMLElement>(".nav-scrim");
  if (!item || !trigger || !panel) return null;
  const others = () => [...(item.parentElement?.children ?? [])].filter((el) => el !== item) as HTMLElement[];
  const firstLink = () => panel.querySelector<HTMLAnchorElement>("a");
  const isOpen = () => navEl.classList.contains("tools-open");
  let timer = 0;
  let pointer = "";
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", panel.id);

  function setOpen(open: boolean) {
    window.clearTimeout(timer);
    if (open === isOpen()) return;
    navEl.classList.toggle("tools-open", open);
    trigger!.setAttribute("aria-expanded", String(open));
    // In the phone menu the rest of the menu sits under the second screen, so it can't take focus.
    others().forEach((el) => { el.inert = open && phone.matches; });
    if (open && phone.matches) panel!.scrollTop = 0;
  }
  function close(restoreFocus: boolean) {
    const was = isOpen();
    setOpen(false);
    if (was && restoreFocus) trigger!.focus();
  }

  trigger.addEventListener("pointerdown", (e) => { pointer = e.pointerType; });
  trigger.addEventListener("click", (e) => {
    const how = e.detail === 0 ? "keyboard" : pointer || "mouse";
    pointer = "";
    if (phone.matches) {
      e.preventDefault();
      setOpen(true);
      back?.focus();
      return;
    }
    // A mouse has already opened the panel by resting on Tools, so its click goes to the Overview.
    if (how !== "mouse" && !isOpen()) {
      e.preventDefault();
      setOpen(true);
      if (how === "keyboard") firstLink()?.focus();
    }
  });
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && !phone.matches) { e.preventDefault(); setOpen(true); firstLink()?.focus(); }
  });
  back?.addEventListener("click", () => close(true));
  item.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse" || phone.matches || navEl.classList.contains("search-open")) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => setOpen(true), 200);
  });
  item.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse" || phone.matches) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => setOpen(false), 150);
  });
  scrim?.addEventListener("click", () => setOpen(false));
  document.addEventListener("click", (e) => { if (isOpen() && !phone.matches && !item.contains(e.target as Node)) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen() && !phone.matches) { e.preventDefault(); close(true); } });
  item.addEventListener("focusout", (e) => { if (isOpen() && !phone.matches && !item.contains(e.relatedTarget as Node)) setOpen(false); });
  phone.addEventListener("change", () => setOpen(false));
  return { isOpen, close };
}

// The search panel. Pagefind's script and the index for the page's language load the first time the
// panel opens. Results come up as you type, eight at most. The arrow keys move between the box and the
// links, Enter opens one, and Escape, the close button or a click outside closes the panel.
function search() {
  const navEl = document.getElementById("nav");
  const panel = document.getElementById("search-panel");
  const input = panel?.querySelector<HTMLInputElement>(".search-input");
  const results = panel?.querySelector<HTMLUListElement>(".search-results");
  const status = panel?.querySelector<HTMLElement>(".search-status");
  const buttons = [...document.querySelectorAll<HTMLButtonElement>(".search-btn")];
  if (!navEl || !panel || !input || !results || !status || !buttons.length) return;
  const base = panel.dataset.base || "/";
  const sections: Record<string, string> = JSON.parse(panel.dataset.sections || "{}");
  const isOpen = () => navEl.classList.contains("search-open");
  let opener: HTMLButtonElement | null = null;
  let engine: Promise<any> | null = null;
  let seq = 0;
  let timer = 0;

  const load = () => {
    if (!engine) {
      engine = import(/* @vite-ignore */ `${base}pagefind/pagefind.js`).then(async (pf) => {
        await pf.options({ baseUrl: base, excerptLength: 24 });
        await pf.init();
        return pf;
      });
      engine.catch(() => { engine = null; });
    }
    return engine;
  };
  function setOpen(open: boolean, from?: HTMLButtonElement, refocus = true) {
    if (open === isOpen()) return;
    if (open && navEl!.classList.contains("open")) navEl!.querySelector<HTMLButtonElement>(".nav-toggle")?.click();
    navEl!.classList.toggle("search-open", open);
    buttons.forEach((b) => b.setAttribute("aria-expanded", String(open)));
    if (open) {
      opener = from ?? null;
      input!.focus();
      load().catch(() => {});
    } else if (refocus) {
      (opener && opener.getClientRects().length ? opener : buttons.find((b) => b.getClientRects().length))?.focus();
    }
  }
  const section = (url: string) => {
    const parts = url.slice(base.length).split("/").filter(Boolean);
    if (parts[0] === "es" || parts[0] === "fr") parts.shift();
    return sections[parts[0]] ?? "";
  };
  function item(r: { url: string; meta?: { title?: string }; excerpt: string }) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = r.url;
    const where = section(r.url);
    if (where) a.append(Object.assign(document.createElement("span"), { className: "search-section", textContent: where }));
    a.append(Object.assign(document.createElement("span"), { className: "search-title", textContent: r.meta?.title || r.url }));
    // Pagefind escapes the page text and only adds <mark> around the words that matched.
    const ex = document.createElement("span");
    ex.className = "search-excerpt";
    ex.innerHTML = r.excerpt;
    a.append(ex);
    li.append(a);
    return li;
  }
  async function run() {
    const q = input!.value.trim();
    const mine = ++seq;
    panel!.classList.toggle("typed", q.length > 0);
    if (!q) { results!.hidden = true; results!.replaceChildren(); status!.textContent = ""; return; }
    try {
      const pf = await load();
      const found = await pf.search(q);
      const data = await Promise.all(found.results.slice(0, 8).map((r: any) => r.data()));
      if (mine !== seq) return;
      results!.replaceChildren(...data.map(item));
      results!.hidden = data.length === 0;
      status!.textContent = data.length ? "" : `${panel!.dataset.none} “${q}”`;
    } catch {
      if (mine !== seq) return;
      results!.hidden = true;
      status!.textContent = panel!.dataset.error || "";
    }
  }
  const links = () => [...panel.querySelectorAll<HTMLAnchorElement>(".search-results a, .search-quick a")].filter((a) => a.getClientRects().length > 0);

  buttons.forEach((b) => b.addEventListener("click", () => setOpen(!isOpen(), b)));
  panel.querySelector(".search-close")?.addEventListener("click", () => setOpen(false));
  panel.querySelector("form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    // Run the search for what is in the box now, so Enter never opens a Quick link or an older result.
    window.clearTimeout(timer);
    if (!input!.value.trim()) return;
    await run();
    results!.querySelector<HTMLAnchorElement>("a")?.click();
  });
  // When focus moves to something outside the panel (Tab past the last link), close it so focus stays visible.
  panel.addEventListener("focusout", (e) => {
    const to = (e as FocusEvent).relatedTarget as Node | null;
    if (!to || panel.contains(to) || buttons.some((b) => b === to)) return;
    setOpen(false, undefined, false);
  });
  input.addEventListener("input", () => { window.clearTimeout(timer); timer = window.setTimeout(run, 120); });
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const list = links();
    const at = list.indexOf(document.activeElement as HTMLAnchorElement);
    e.preventDefault();
    if (e.key === "ArrowDown") (list[at + 1] ?? list[at] ?? input)?.focus();
    else if (at <= 0) input.focus();
    else list[at - 1].focus();
  });
  document.addEventListener("click", (e) => {
    const t = e.target as Node;
    if (isOpen() && !panel.contains(t) && !buttons.some((b) => b.contains(t))) setOpen(false);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { e.preventDefault(); setOpen(false); } });
}

function copyButtons() {
  document.addEventListener("click", async (ev) => {
    const btn = (ev.target as HTMLElement).closest<HTMLElement>("[data-copy], [data-copy-from], [data-copy-url]");
    if (!btn) return;
    if (btn.dataset.copy) return copyText(btn.dataset.copy);
    if (btn.dataset.copyFrom) {
      const src = document.querySelector<HTMLElement>(btn.dataset.copyFrom);
      if (src) return copyText((src as HTMLTextAreaElement).value ?? src.textContent ?? "");
    }
    if (btn.dataset.copyUrl) await copyFromUrl(btn.dataset.copyUrl, (t) => t, btn.dataset.copyLabel || COPIED[document.documentElement.lang] || "Copied");
  });
  // Load the files behind copy buttons as soon as the page opens. Safari only lets a page write to the
  // clipboard during the click itself, so the text has to be ready before the click, not fetched after it.
  document.querySelectorAll<HTMLElement>("[data-copy-url]").forEach((b) => { loadText(b.dataset.copyUrl!).catch(() => {}); });
}

const textCache = new Map<string, Promise<string>>();
const ready = new Map<string, string>();
// Fetches a text file once and keeps it. A failed or missing file rejects, so a 404 page is never copied.
export function loadText(url: string): Promise<string> {
  let p = textCache.get(url);
  if (!p) {
    p = fetch(url)
      .then((res) => { if (!res.ok) throw new Error(String(res.status)); return res.text(); })
      .then((t) => { ready.set(url, t); return t; });
    p.catch(() => textCache.delete(url));
    textCache.set(url, p);
  }
  return p;
}

// Copies text built from a fetched file. If the file is already loaded, the copy happens inside the click.
// If not, Safari still accepts a ClipboardItem that waits for the file.
export async function copyFromUrl(url: string, build: (text: string) => string, label: string) {
  const fail = () => toast(({ es: "No se pudo cargar el reglamento. Inténtalo de nuevo.", fr: "Impossible de charger le règlement. Réessayez." } as Record<string, string>)[document.documentElement.lang] || "Couldn't load the rulebook. Try again.");
  const cached = ready.get(url);
  if (cached !== undefined) return copyText(build(cached), label);
  const pending = loadText(url).then(build);
  if ("ClipboardItem" in window && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": pending.then((t) => new Blob([t], { type: "text/plain" })) })]);
      toast(label);
      return;
    } catch {
      // Fall through: the file failed, or this browser refused the delayed write.
    }
  }
  try { await copyText(await pending, label); } catch { fail(); }
}

// On phones, pages with a product bar hide the global nav while you scroll down and bring it back
// when you scroll up, so only the 52 px product bar stays on screen.
function navAway() {
  if (!document.querySelector(".subnav")) return;
  const phone = window.matchMedia("(max-width: 734px)");
  const root = document.documentElement;
  let last = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (!phone.matches || root.classList.contains("menu-open")) { root.classList.remove("nav-away"); last = y; return; }
    if (Math.abs(y - last) < 6) return;
    root.classList.toggle("nav-away", y > last && y > 120);
    last = y;
  }, { passive: true });
}

// The product bar's section menu on phones: the chevron opens and closes it, and Escape or a
// click outside closes it.
function productBar() {
  const bar = document.querySelector<HTMLElement>(".subnav");
  const toggle = bar?.querySelector<HTMLButtonElement>(".subnav-toggle");
  if (!bar || !toggle) return;
  const setOpen = (open: boolean) => {
    bar.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close the titus-humanizer menu" : "Open the titus-humanizer menu");
  };
  toggle.addEventListener("click", () => setOpen(!bar.classList.contains("open")));
  document.addEventListener("click", (e) => { if (bar.classList.contains("open") && !bar.contains(e.target as Node)) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("open")) { setOpen(false); toggle.focus(); } });
}

// The language button opens a panel of the three languages. A click outside, Escape, or moving focus
// out of it closes the panel. On phones the panel is part of the open menu and the button is hidden.
function langMenu() {
  const box = document.querySelector<HTMLElement>(".nav-lang");
  const btn = box?.querySelector<HTMLButtonElement>(".lang-btn");
  if (!box || !btn) return;
  const isOpen = () => box.classList.contains("open");
  const setOpen = (open: boolean) => {
    box.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  };
  btn.addEventListener("click", () => {
    setOpen(!isOpen());
    if (isOpen()) box.querySelector<HTMLAnchorElement>('.lang-opt[aria-current="true"]')?.focus();
  });
  document.addEventListener("click", (e) => { if (isOpen() && !box.contains(e.target as Node)) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { setOpen(false); btn.focus(); } });
  box.addEventListener("focusout", (e) => { if (isOpen() && !box.contains(e.relatedTarget as Node)) setOpen(false); });
}

// The appearance button opens a panel with Match my device, Light and Dark, and closes like the language one.
// Light and Dark are saved in local storage as "theme". Match my device removes it, so the site follows the
// device again. An inline script in the page head applies a saved choice before the page is drawn.
function themeMenu() {
  const box = document.querySelector<HTMLElement>(".nav-theme");
  const btn = box?.querySelector<HTMLButtonElement>(".theme-btn");
  if (!box || !btn) return;
  const root = document.documentElement;
  const current = () => (root.dataset.theme === "light" || root.dataset.theme === "dark" ? root.dataset.theme : "system");
  const metas = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
  const show = () => {
    const choice = current();
    box.querySelectorAll<HTMLButtonElement>(".theme-opt").forEach((o) => o.setAttribute("aria-pressed", String(o.dataset.themeChoice === choice)));
    metas.forEach((m) => {
      const dark = choice === "dark" || (choice === "system" && m.media.includes("dark"));
      m.content = dark ? "#000000" : "#ffffff";
    });
  };
  const isOpen = () => box.classList.contains("open");
  const setOpen = (open: boolean) => {
    box.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  };
  btn.addEventListener("click", () => {
    setOpen(!isOpen());
    if (isOpen()) box.querySelector<HTMLButtonElement>('.theme-opt[aria-pressed="true"]')?.focus();
  });
  box.querySelectorAll<HTMLButtonElement>(".theme-opt").forEach((o) => o.addEventListener("click", () => {
    const choice = o.dataset.themeChoice;
    try {
      if (choice === "light" || choice === "dark") localStorage.setItem("theme", choice);
      else localStorage.removeItem("theme");
    } catch { /* Storage can be blocked. The choice then lasts until the next page. */ }
    if (choice === "light" || choice === "dark") root.dataset.theme = choice;
    else delete root.dataset.theme;
    show();
    if (window.matchMedia("(min-width: 735px)").matches) { setOpen(false); btn.focus(); }
  }));
  document.addEventListener("click", (e) => { if (isOpen() && !box.contains(e.target as Node)) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { setOpen(false); btn.focus(); } });
  box.addEventListener("focusout", (e) => { if (isOpen() && !box.contains(e.relatedTarget as Node)) setOpen(false); });
  show();
}

// The footer's site-map columns are open on wide screens and fold into a list of headings on phones.
function footerColumns() {
  const cols = [...document.querySelectorAll<HTMLDetailsElement>(".footer-col")];
  if (!cols.length) return;
  const phone = window.matchMedia("(max-width: 734px)");
  const apply = () => cols.forEach((d) => { d.open = !phone.matches; });
  apply();
  phone.addEventListener("change", apply);
}

export function initSite() {
  nav();
  navAway();
  productBar();
  langMenu();
  themeMenu();
  search();
  footerColumns();
  revealOnScroll();
  copyButtons();
}
