// The Humanize panel on the Checker page. It sends the visitor's text to the site's Worker
// (/api/humanize), which runs the titus-humanizer skill with Claude and streams the reply back as JSON
// lines. The page then scores the original and the result in the browser with titus_tools.py, as the
// Checker does. The Word rarity check runs in the browser only and sends nothing.
import { compare, rarity, load } from "./titus";
import { setRing } from "./ring";
import { copyText, toast } from "./site";

const NOTES_MARK = "===NOTES===";
const REWRITES = new Set(["default", "short", "boost", "paraphrase", "target"]);

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

// A little Markdown for Review and Feedback: bold, italics, inline code and headings. Everything is escaped first.
function lightMarkdown(text: string) {
  return escapeHtml(text)
    .replace(/^#{1,6}\s+(.+)$/gm, "<strong>$1</strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/`([^`\n]+)`/g, "<code>$1</code>");
}

// A word-level diff: the longest common run of words, with the rest marked as removed or added.
export function diffWords(a: string, b: string) {
  const A = a.split(/(\s+)/).filter(Boolean);
  const B = b.split(/(\s+)/).filter(Boolean);
  const n = A.length, m = B.length;
  // Texts are at most about 1,000 words (2,000 tokens with spaces), so a full table is fine.
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
    dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  }
  // Walk the table into a list of kept, removed and added tokens.
  const ops: [" " | "-" | "+", string][] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { ops.push([" ", A[i]]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) ops.push(["-", A[i++]]);
    else ops.push(["+", B[j++]]);
  }
  while (i < n) ops.push(["-", A[i++]]);
  while (j < m) ops.push(["+", B[j++]]);
  // Each stretch of changes shows as one removed run and then one added run, which reads far better than
  // alternating single words. Spaces kept between two changes belong to the stretch.
  const out: string[] = [];
  let del = "", ins = "";
  const flush = () => {
    const tail = (del || ins).match(/\s*$/)![0];
    if (del.trim()) out.push(`<del>${escapeHtml(del.trim())}</del>`);
    if (del.trim() && ins.trim()) out.push(" ");
    if (ins.trim()) out.push(`<ins>${escapeHtml(ins.trim())}</ins>`);
    if (del || ins) out.push(escapeHtml(tail));
    del = ins = "";
  };
  for (const [op, tok] of ops) {
    const space = /^\s+$/.test(tok);
    if (op === "-") del += tok;
    else if (op === "+") ins += tok;
    else if (space && (del || ins)) { del += tok; ins += tok; }
    else { flush(); out.push(escapeHtml(tok)); }
  }
  flush();
  return out.join("");
}

type Line = { t: "text"; v: string } | { t: "done"; id: number | null; stop: string } | { t: "error"; error: string };

export function initHumanize(input: HTMLTextAreaElement) {
  const panel = document.getElementById("hz");
  if (!panel) return;
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const W: Record<string, string> = JSON.parse(panel.dataset.words!);
  const HELP: Record<string, string> = JSON.parse(panel.dataset.help!);
  const api = panel.dataset.api!;
  const sitekey = panel.dataset.sitekey || "";
  const lang = panel.dataset.lang || "en";
  const rewriteUrl = panel.dataset.rewrite!;
  const modeEl = $<HTMLSelectElement>("hz-mode");
  const go = $<HTMLButtonElement>("hz-go");
  const status = $("hz-status");
  const textEl = $("hz-text");
  const diffEl = $("hz-diff");
  const diffBtn = $<HTMLButtonElement>("hz-diff-btn");
  const copyBtn = $<HTMLButtonElement>("hz-copy");
  let result = "";
  let original = "";

  // Fills in {rewrite} with a link to the Rewrite page.
  const withLink = (el: HTMLElement, text: string) => {
    el.replaceChildren();
    const [a, b = ""] = text.split("{rewrite}");
    el.append(a);
    if (text.includes("{rewrite}")) {
      const link = document.createElement("a");
      link.href = rewriteUrl;
      link.textContent = W.rewriteLink;
      el.append(link, b);
    }
  };

  const showFields = () => {
    const mode = modeEl.value;
    $("hz-help").textContent = HELP[mode] || "";
    $("hz-full-row").hidden = mode !== "default";
    $("hz-target").hidden = mode !== "target";
    $("hz-note").hidden = mode === "rarity";
    $("hz-turnstile").hidden = mode === "rarity";
  };
  modeEl.addEventListener("change", showFields);
  showFields();

  // Turnstile loads the first time the visitor reaches into the panel. The chat may have loaded it already.
  const w = window as any;
  let token = "";
  let widget: string | undefined;
  let checkReady: Promise<void> | null = null;
  const loadCheck = () => {
    if (!sitekey) return Promise.resolve();
    if (!checkReady) {
      checkReady = new Promise<void>((resolve) => {
        let wait = 0;
        const ready = () => { if (w.turnstile) { window.clearInterval(wait); resolve(); } };
        window.addEventListener("turnstile:ready", ready);
        wait = window.setInterval(ready, 250);
        if (!document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')) {
          w.siteTurnstileReady = () => window.dispatchEvent(new Event("turnstile:ready"));
          const s = document.createElement("script");
          s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=siteTurnstileReady";
          s.async = true;
          document.body.appendChild(s);
        }
        ready();
      }).then(() => {
        widget = w.turnstile.render($("hz-turnstile"), {
          sitekey,
          language: lang,
          callback: (t: string) => { token = t; },
          "expired-callback": () => { token = ""; },
          "error-callback": () => { token = ""; },
        });
      });
    }
    return checkReady;
  };
  const resetCheck = () => { token = ""; if (widget !== undefined) w.turnstile?.reset?.(widget); };
  panel.addEventListener("focusin", () => { loadCheck(); load(); }, { once: true });
  panel.addEventListener("pointerenter", () => { loadCheck(); }, { once: true });

  const setDiff = (on: boolean) => {
    diffEl.hidden = !on;
    $("hz-diff-note").hidden = !on;
    textEl.hidden = on;
    diffBtn.setAttribute("aria-pressed", String(on));
    diffBtn.textContent = on ? W.hideChanges : W.showChanges;
    if (on) diffEl.innerHTML = diffWords(original, result);
  };
  diffBtn.addEventListener("click", () => setDiff(diffEl.hidden));
  copyBtn.addEventListener("click", () => result && copyText(result, W.copied));

  const fail = (message: string) => {
    textEl.classList.remove("typing");
    const p = document.createElement("p");
    p.className = "hz-error";
    withLink(p, message);
    textEl.replaceChildren(p);
    copyBtn.hidden = true;
    diffBtn.hidden = true;
  };
  const errorText = (code: string) => ({
    turnstile: W.eTurnstile, daily: W.eDaily, budget: W.eBudget, "too-long": W.eTooLong, options: W.eOptions,
    busy: W.eBusy, unavailable: W.eUnavailable, refused: W.eRefused,
  } as Record<string, string>)[code] || W.eFailed;

  async function runRarity(text: string) {
    $("hz-out-title").textContent = W.outRarity;
    status.textContent = W.checkingRarity;
    try {
      const r = await rarity(text);
      if (!r.report) { fail(W.rarityMissing); return; }
      $("hz-report").textContent = r.report;
      $("hz-compare").hidden = false;
      $("hz-compare").querySelector<HTMLElement>(".compare-rings")!.hidden = true;
      textEl.replaceChildren();
      textEl.hidden = true;
    } catch (e) {
      console.error(e);
      fail(W.eFailed);
    }
  }

  async function run() {
    const text = input.value;
    const mode = modeEl.value;
    if (!text.trim()) { toast(W.pasteFirst); input.focus(); return; }
    if (!navigator.onLine && mode !== "rarity") { status.textContent = W.eOffline; return; }
    const options: Record<string, unknown> = {};
    if (mode === "default") options.full = $<HTMLInputElement>("hz-full").checked;
    if (mode === "target") {
      const length = Number($<HTMLInputElement>("hz-length").value);
      if (!Number.isInteger(length) || length < 1) { status.textContent = W.eOptions; $("hz-length").focus(); return; }
      options.length = length;
      options.unit = $<HTMLSelectElement>("hz-unit").value;
      options.exact = $<HTMLSelectElement>("hz-bound").value === "exact";
    }
    if (mode !== "rarity" && sitekey && !token) {
      await Promise.race([loadCheck(), new Promise((r) => setTimeout(r, 4000))]);
      for (let i = 0; i < 20 && !token; i++) await new Promise((r) => setTimeout(r, 150));
      if (!token) { status.textContent = W.finishCheck; return; }
    }

    original = text;
    result = "";
    go.disabled = true;
    const out = $("hz-out");
    out.hidden = false;
    textEl.hidden = false;
    textEl.replaceChildren();
    setDiff(false);
    diffBtn.hidden = true;
    copyBtn.hidden = true;
    $("hz-notes").hidden = true;
    $("hz-length-line").hidden = true;
    $("hz-compare").hidden = true;
    $("hz-compare").querySelector<HTMLElement>(".compare-rings")!.hidden = false;
    out.scrollIntoView({ behavior: "smooth", block: "start" });
    try {
      if (mode === "rarity") { await runRarity(text); return; }
      $("hz-out-title").textContent = mode === "review" ? W.outReview : mode === "feedback" ? W.outFeedback : W.outRewrite;
      status.textContent = W.working;
      textEl.classList.add("typing");
      let res: Response;
      try {
        res = await fetch(api, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" },
          body: JSON.stringify({ text, mode, options, lang, token }),
        });
      } catch {
        fail(navigator.onLine ? W.eFailed : W.eOffline);
        return;
      } finally {
        resetCheck();
      }
      if (!(res.headers.get("Content-Type") || "").includes("ndjson")) {
        const body = await res.json().catch(() => ({}));
        fail(errorText(body.error));
        return;
      }
      let reply = "";
      let end: Line | null = null;
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const show = () => {
        const visible = reply.split(NOTES_MARK)[0];
        if (mode === "review" || mode === "feedback") textEl.innerHTML = lightMarkdown(visible);
        else textEl.textContent = visible;
      };
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop()!;
          for (const raw of lines) {
            if (!raw.trim()) continue;
            const line = JSON.parse(raw) as Line;
            if (line.t === "text") reply += line.v;
            else end = line;
          }
          show();
        }
      } catch {
        // The connection dropped partway, so the text so far is incomplete. Say so in place of it.
        fail(navigator.onLine ? W.eFailed : W.eOffline);
        return;
      }
      textEl.classList.remove("typing");
      if (!end || end.t === "error") { fail(errorText(end && end.t === "error" ? end.error : "")); return; }

      const [body, notes = ""] = reply.split(NOTES_MARK).map((s) => s.trim());
      result = body;
      show();
      copyBtn.hidden = false;
      if (notes) { $("hz-notes-text").textContent = notes; $("hz-notes").hidden = false; }
      if (REWRITES.has(mode)) {
        diffBtn.hidden = false;
        const showLength = () => {
          if (mode !== "target") return;
          const words = (result.match(/\S+/g) || []).length;
          const line = $("hz-length-line");
          line.textContent = W.lengthLine.replace("{w}", String(words)).replace("{c}", String([...result].length));
          line.hidden = false;
        };
        // The length shows at once, and again after the cleanup in case it removed hidden characters.
        showLength();
        try {
          const c = await compare(text, body);
          if (c.cleaned_rewrite !== body) { result = c.cleaned_rewrite; textEl.textContent = result; }
          setRing("hz-ring-before", c.before.score, c.before.tier, c.before.score === null ? W.tooShort : undefined);
          setRing("hz-ring-after", c.after.score, c.after.tier, c.after.score === null ? W.tooShort : undefined);
          let report = c.report;
          if (mode === "boost") {
            const r = await rarity(text, result);
            if (r.report) report += `\n\n${r.report}`;
          }
          $("hz-report").textContent = report;
          $("hz-compare").hidden = false;
          showLength();
        } catch (e) {
          // The result still shows. Only the score is missing, for example when Python can't start.
          console.error(e);
        }
      }
    } finally {
      textEl.classList.remove("typing");
      go.disabled = false;
      status.textContent = "";
    }
  }
  go.addEventListener("click", run);
}
