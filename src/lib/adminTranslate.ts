// The "Translate to English" button on the admin pages. It sends a comment, or a chat's question and answer, to
// the Worker (POST /api/admin/translate), which asks Claude for an English version. The English shows under the
// original on the page only. Nothing is saved, and the cost counts toward the chatbot's monthly spending limit.

const PROBLEMS: Record<string, string> = {
  token: "That token doesn't match the one on the Worker.",
  "admin-off": "Translation is off until the Worker has a COMMENTS_ADMIN_TOKEN secret of at least 32 characters.",
  busy: "Too many tries in a short time. Wait a minute.",
  limit: "The chatbot's monthly spending limit is used up, so translation is off until next month.",
  "no-key": "Translation needs the ANTHROPIC_API_KEY secret on the Worker.",
  invalid: "This text is too long to translate here.",
};

type Options = {
  api: string;
  token: () => string;
  // The texts to translate, in order, and a label for each English version, such as "Question".
  parts: () => { label: string; text: string }[];
  // Where the English goes.
  into: HTMLElement;
};

export function translateButton({ api, token, parts, into }: Options) {
  const button = Object.assign(document.createElement("button"), { type: "button", className: "btn btn-small", textContent: "Translate to English" });
  const box = Object.assign(document.createElement("div"), { className: "mod-trans" });
  box.setAttribute("aria-live", "polite");
  box.hidden = true;
  button.addEventListener("click", async () => {
    const list = parts().filter((p) => p.text && p.text.trim());
    if (!list.length) return;
    // The English goes at the end of the item, under its buttons.
    if (!box.isConnected) into.append(box);
    button.disabled = true;
    button.textContent = "Translating...";
    box.hidden = false;
    box.replaceChildren(Object.assign(document.createElement("p"), { className: "small muted", textContent: "Asking Claude for the English..." }));
    try {
      const res = await fetch(api, {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}`, Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ texts: list.map((p) => p.text) }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "server");
      const rows = (out.translations || []) as { from: string; english: string }[];
      box.replaceChildren();
      if (rows.every((r) => /^english$/i.test(r.from))) {
        box.append(Object.assign(document.createElement("p"), { className: "small muted", textContent: "This is already in English." }));
      } else {
        rows.forEach((r, i) => {
          if (/^english$/i.test(r.from)) return;
          const p = document.createElement("p");
          const label = Object.assign(document.createElement("strong"), { textContent: list.length > 1 ? `${list[i].label}, from ${r.from}: ` : `From ${r.from}: ` });
          p.append(label, r.english);
          p.lang = "en";
          box.append(p);
        });
      }
      button.textContent = "Translated";
    } catch (err: any) {
      box.replaceChildren(Object.assign(document.createElement("p"), { className: "small chat-err", textContent: PROBLEMS[err?.message] || "The translation didn't work. Try again in a minute." }));
      button.disabled = false;
      button.textContent = "Translate to English";
    }
  });
  return button;
}

// Translates Titus's English reply into Spanish or French for the reply box on the moderation page. Returns the
// translation, or throws an Error whose message is a sentence to show.
export async function translateReply(api: string, token: string, text: string, to: "es" | "fr") {
  const res = await fetch(api, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ texts: [text], to }),
  });
  const out = await res.json().catch(() => ({}));
  const english = res.ok && out.translations && out.translations[0] ? String(out.translations[0].english || "") : "";
  if (!english) throw new Error(PROBLEMS[out.error] || "The translation didn't work. Try again in a minute.");
  return english;
}

// A first guess at the language a comment is written in, for the reply box's language menu. Titus can change it.
export function guessLanguage(text: string): "es" | "fr" | "" {
  const t = ` ${text.toLowerCase()} `;
  const fr = (t.match(/[àâçèêëîïôûùœ]| (je|vous|merci|c'est|très|avec|pour|est|les|des) /g) || []).length;
  const es = (t.match(/[ñ¿¡áíóú]| (gracias|muy|para|con|está|es|los|las|una|que) /g) || []).length;
  if (!fr && !es) return "";
  return fr > es ? "fr" : "es";
}
