// The titus-scraper query dictionary, ported from the Query class in titus_scraper.py (v2.5.1, unchanged since v2.4.0), so the
// Try it tab matches posts the same way the tool does. Exact hashtags, phrases and counter-tags stay apart,
// and each post records how it matched.

export type Kind = "hashtag" | "topic";
export type MatchType = "hashtag" | "phrase" | "counter" | "";

export interface QueryInput {
  kind: Kind;
  value: string;
  aliases: string[];
  exclude: string[];
  counter: string[];
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function splitCamel(tag: string): string[] {
  const t = tag.replace(/^#+/, "");
  return t.match(/[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+|\d+/g) ?? [t];
}

export function splitList(s: string): string[] {
  return s.split(/[,\n]+/).map((x) => x.trim()).filter(Boolean);
}

export class Query {
  constructor(readonly q: QueryInput) {}

  givenTags(): string[] {
    const vals = this.q.kind === "hashtag" ? this.q.value.split(/[,\s]+/).map((v) => v.trim()).filter(Boolean) : [];
    return [...vals.map((v) => (v.startsWith("#") ? v : `#${v}`)), ...this.q.aliases.filter((a) => a.startsWith("#"))];
  }

  hashtags(): string[] {
    const base = new Set<string>();
    if (this.q.kind === "topic") {
      base.add((this.q.value.match(/\w+/g) ?? []).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join("").toLowerCase());
    }
    for (const t of this.givenTags()) base.add(t.replace(/^#/, "").toLowerCase());
    base.delete("");
    return [...base].sort();
  }

  phrases(): string[] {
    const out = new Set<string>();
    if (this.q.kind === "hashtag") {
      for (const t of this.givenTags()) {
        const words = splitCamel(t);
        if (words.length > 1) out.add(words.map((w) => w.toLowerCase()).join(" "));
      }
    } else {
      const p = (this.q.value.toLowerCase().match(/\w+/g) ?? []).join(" ");
      if (p) out.add(p);
    }
    for (const a of this.q.aliases) if (!a.startsWith("#")) out.add(a.toLowerCase());
    return [...out].sort();
  }

  counterTags(): string[] {
    return [...new Set(this.q.counter.filter((c) => c.startsWith("#")).map((c) => c.replace(/^#/, "").toLowerCase()))].sort();
  }

  counterPhrases(): string[] {
    return [...new Set(this.q.counter.filter((c) => !c.startsWith("#")).map((c) => c.toLowerCase()))].sort();
  }

  // The words of the query itself, left out of word counts and networks (query_stopwords in the script).
  stopwords(): Set<string> {
    const words = new Set<string>();
    const add = (v: string) => {
      for (const w of v.toLowerCase().match(/[a-z]+/g) ?? []) words.add(w);
      for (const w of v.match(/[A-Z]?[a-z]+/g) ?? []) words.add(w.toLowerCase());
    };
    add(this.q.value);
    words.add(this.q.value.replace(/^#/, "").toLowerCase());
    for (const a of [...this.q.aliases, ...this.q.counter]) {
      add(a);
      words.add(a.replace(/^#/, "").toLowerCase());
    }
    return words;
  }

  // The dictionary as the tool lists it in protocol.md and the report.
  variants(): { variant: string; type: string; role: string }[] {
    return [
      ...this.hashtags().map((t) => ({ variant: `#${t}`, type: "hashtag", role: "main" })),
      ...this.phrases().map((p) => ({ variant: p, type: "phrase", role: "main" })),
      ...this.counterTags().map((t) => ({ variant: `#${t}`, type: "counter", role: "counter" })),
      ...this.counterPhrases().map((p) => ({ variant: p, type: "counter", role: "counter" })),
      ...this.q.exclude.map((x) => ({ variant: x, type: "exclude", role: "false match" })),
    ];
  }

  match(text: string): { type: MatchType; rule: string } {
    const low = (text || "").toLowerCase();
    if (this.q.exclude.some((x) => low.includes(x.toLowerCase()))) return { type: "", rule: "" };
    const squashed = low.replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ");
    const tagIn = (t: string) => new RegExp(`(?<![\\w#])#${esc(t)}(?!\\w)`).test(low);
    const phraseIn = (p: string) => new RegExp(`\\b${esc(p)}\\b`).test(squashed);
    for (const t of this.hashtags()) if (tagIn(t)) return { type: "hashtag", rule: `#${t}` };
    for (const p of this.phrases()) if (phraseIn(p)) return { type: "phrase", rule: p };
    for (const t of this.counterTags()) if (tagIn(t)) return { type: "counter", rule: `#${t}` };
    for (const p of this.counterPhrases()) if (phraseIn(p)) return { type: "counter", rule: p };
    return { type: "", rule: "" };
  }
}
