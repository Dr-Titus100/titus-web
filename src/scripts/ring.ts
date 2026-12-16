// The tier names in the page's language. Spanish and French pages also write the score with a comma.
const TIERS: Record<string, Record<string, string>> = {
  es: { low: "Baja", medium: "Media", high: "Alta", none: "Sin puntuar" },
  fr: { low: "Faible", medium: "Moyen", high: "Élevé", none: "Non noté" },
};
const lang = () => document.documentElement.lang;
const tierName = (tier: string) => TIERS[lang()]?.[tier] ?? (tier === "none" ? "Not scored" : `${tier[0].toUpperCase()}${tier.slice(1)}`);
const num = (n: number) => (lang() === "en" ? n.toFixed(2) : n.toFixed(2).replace(".", ","));

// Animates a ScoreRing to a score from 0 to 1, or shows that the text was too short.
export function setRing(id: string, score: number | null, tier: string, note?: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const fill = el.querySelector<SVGCircleElement>(".ring-fill")!;
  const value = el.querySelector<HTMLElement>(".ring-value")!;
  const label = el.querySelector<HTMLElement>(".ring-tier")!;
  el.dataset.tier = score === null ? "none" : tier;
  fill.style.strokeDashoffset = String(100 - Math.round((score ?? 0) * 100));
  label.textContent = note ?? tierName(score === null ? "none" : tier);
  if (score === null) { value.textContent = "--"; return; }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const from = parseFloat((value.textContent || "0").replace(",", ".")) || 0;
  const t0 = performance.now();
  const dur = reduce ? 1 : 1100;
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    value.textContent = num(from + (score - from) * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
