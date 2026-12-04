// VADER sentiment (Hutto and Gilbert, 2014), ported from vaderSentiment for the Try it tab.
// titus-scraper uses VADER when the transformer model isn't installed, with the same cut-offs:
// compound 0.05 or more is positive, -0.05 or less is negative, and anything between is neutral.
// The lexicon is MIT licensed (src/data/scraper/vader-LICENSE.txt). Emoji descriptions are left out.

const B_INCR = 0.293, B_DECR = -0.293, C_INCR = 0.733, N_SCALAR = -0.74;
const NEGATE = new Set(["aint", "arent", "cannot", "cant", "couldnt", "darent", "didnt", "doesnt", "ain't", "aren't", "can't",
  "couldn't", "daren't", "didn't", "doesn't", "dont", "hadnt", "hasnt", "havent", "isnt", "mightnt", "mustnt", "neither",
  "don't", "hadn't", "hasn't", "haven't", "isn't", "mightn't", "mustn't", "neednt", "needn't", "never", "none", "nope", "nor",
  "not", "nothing", "nowhere", "oughtnt", "shant", "shouldnt", "uhuh", "wasnt", "werent", "oughtn't", "shan't", "shouldn't",
  "uh-uh", "wasn't", "weren't", "without", "wont", "wouldnt", "won't", "wouldn't", "rarely", "seldom", "despite"]);
const up = ["absolutely", "amazingly", "awfully", "completely", "considerable", "considerably", "decidedly", "deeply", "effing",
  "enormous", "enormously", "entirely", "especially", "exceptional", "exceptionally", "extreme", "extremely", "fabulously",
  "flipping", "flippin", "frackin", "fracking", "fricking", "frickin", "frigging", "friggin", "fully", "fuckin", "fucking",
  "fuggin", "fugging", "greatly", "hella", "highly", "hugely", "incredible", "incredibly", "intensely", "major", "majorly",
  "more", "most", "particularly", "purely", "quite", "really", "remarkably", "so", "substantially", "thoroughly", "total",
  "totally", "tremendous", "tremendously", "uber", "unbelievably", "unusually", "utter", "utterly", "very"];
const down = ["almost", "barely", "hardly", "just enough", "kind of", "kinda", "kindof", "kind-of", "less", "little", "marginal",
  "marginally", "occasional", "occasionally", "partly", "scarce", "scarcely", "slight", "slightly", "somewhat", "sort of",
  "sorta", "sortof", "sort-of"];
const BOOST = new Map<string, number>([...up.map((w) => [w, B_INCR] as [string, number]), ...down.map((w) => [w, B_DECR] as [string, number])]);
const SPECIAL = new Map<string, number>(Object.entries({ "the shit": 3, "the bomb": 3, "bad ass": 1.5, "badass": 1.5, "bus stop": 0,
  "yeah right": -2, "kiss of death": -1.5, "to die for": 3, "beating heart": 3.1, "broken heart": -2.9 }));
const PUNCT = /^[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]+|[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]+$/g;

export type Lexicon = Map<string, number>;

export function parseLexicon(raw: string): Lexicon {
  const lex: Lexicon = new Map();
  for (const line of raw.split("\n")) {
    const [w, v] = line.split("\t");
    if (w && v) lex.set(w, parseFloat(v));
  }
  return lex;
}

const isUpper = (w: string) => /[A-Z]/.test(w) && w === w.toUpperCase();
const negated = (w: string) => NEGATE.has(w) || w.includes("n't");
const normalize = (s: number) => Math.max(-1, Math.min(1, s / Math.sqrt(s * s + 15)));

export function compound(lex: Lexicon, text: string): number {
  const words = text.split(/\s+/).filter(Boolean).map((t) => {
    const s = t.replace(PUNCT, "");
    return s.length <= 2 ? t : s;
  });
  const lower = words.map((w) => w.toLowerCase());
  const caps = words.filter(isUpper).length;
  const capDiff = caps > 0 && caps < words.length;
  const scalar = (w: string, valence: number) => {
    let s = BOOST.get(w.toLowerCase()) ?? 0;
    if (!s) return 0;
    if (valence < 0) s = -s;
    if (isUpper(w) && capDiff) s += valence > 0 ? C_INCR : -C_INCR;
    return s;
  };
  const sentiments: number[] = [];
  words.forEach((item, i) => {
    const low = lower[i];
    if (BOOST.has(low) || (low === "kind" && lower[i + 1] === "of")) { sentiments.push(0); return; }
    let valence = 0;
    const base = lex.get(low);
    if (base !== undefined) {
      valence = base;
      if (low === "no" && i !== words.length - 1 && lex.has(lower[i + 1])) valence = 0;
      if ((i > 0 && lower[i - 1] === "no") || (i > 1 && lower[i - 2] === "no") || (i > 2 && lower[i - 3] === "no" && ["or", "nor"].includes(lower[i - 1]))) {
        valence = base * N_SCALAR;
      }
      if (isUpper(item) && capDiff) valence += valence > 0 ? C_INCR : -C_INCR;
      for (let k = 0; k < 3; k++) {
        if (i > k && !lex.has(lower[i - (k + 1)])) {
          let s = scalar(words[i - (k + 1)], valence);
          if (k === 1 && s) s *= 0.95;
          if (k === 2 && s) s *= 0.9;
          valence += s;
          // negation
          if (k === 0 && negated(lower[i - 1])) valence *= N_SCALAR;
          if (k === 1) {
            if (lower[i - 2] === "never" && (lower[i - 1] === "so" || lower[i - 1] === "this")) valence *= 1.25;
            else if (lower[i - 2] === "without" && lower[i - 1] === "doubt") { /* unchanged */ }
            else if (negated(lower[i - 2])) valence *= N_SCALAR;
          }
          if (k === 2) {
            if ((lower[i - 3] === "never" && (lower[i - 2] === "so" || lower[i - 2] === "this")) || lower[i - 1] === "so" || lower[i - 1] === "this") valence *= 1.25;
            else if (lower[i - 3] === "without" && (lower[i - 2] === "doubt" || lower[i - 1] === "doubt")) { /* unchanged */ }
            else if (negated(lower[i - 3])) valence *= N_SCALAR;
            // special idioms
            const seqs = [`${lower[i - 1]} ${low}`, `${lower[i - 2]} ${lower[i - 1]} ${low}`, `${lower[i - 2]} ${lower[i - 1]}`,
              `${lower[i - 3]} ${lower[i - 2]} ${lower[i - 1]}`, `${lower[i - 3]} ${lower[i - 2]}`];
            for (const s2 of seqs) if (SPECIAL.has(s2)) { valence = SPECIAL.get(s2)!; break; }
            if (words.length - 1 > i && SPECIAL.has(`${low} ${lower[i + 1]}`)) valence = SPECIAL.get(`${low} ${lower[i + 1]}`)!;
            if (words.length - 1 > i + 1 && SPECIAL.has(`${low} ${lower[i + 1]} ${lower[i + 2]}`)) valence = SPECIAL.get(`${low} ${lower[i + 1]} ${lower[i + 2]}`)!;
            for (const n of [`${lower[i - 3]} ${lower[i - 2]} ${lower[i - 1]}`, `${lower[i - 3]} ${lower[i - 2]}`, `${lower[i - 2]} ${lower[i - 1]}`]) {
              if (BOOST.has(n)) valence += BOOST.get(n)!;
            }
          }
        }
      }
      // "least"
      if (i > 1 && !lex.has(lower[i - 1]) && lower[i - 1] === "least") {
        if (lower[i - 2] !== "at" && lower[i - 2] !== "very") valence *= N_SCALAR;
      } else if (i > 0 && !lex.has(lower[i - 1]) && lower[i - 1] === "least") valence *= N_SCALAR;
    }
    sentiments.push(valence);
  });
  // "but": words before it count half, words after it count one and a half times.
  const bi = lower.indexOf("but");
  if (bi >= 0) sentiments.forEach((s, j) => { if (j < bi) sentiments[j] = s * 0.5; else if (j > bi) sentiments[j] = s * 1.5; });
  if (!sentiments.length) return 0;
  let sum = sentiments.reduce((a, b) => a + b, 0);
  const ep = Math.min((text.match(/!/g) ?? []).length, 4) * 0.292;
  const qn = (text.match(/\?/g) ?? []).length;
  const qm = qn > 1 ? (qn <= 3 ? qn * 0.18 : 0.96) : 0;
  if (sum > 0) sum += ep + qm;
  else if (sum < 0) sum -= ep + qm;
  return normalize(sum);
}

export const label = (c: number) => (c >= 0.05 ? "positive" : c <= -0.05 ? "negative" : "neutral");
