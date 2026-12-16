// The lessons of the Teaching page in each language. The English lessons live in data/teaching.ts.
// The Spanish and French files hold only the words, keyed by their place in that data, such as
// "lessons.0.title" or "languages.1.lessons.2.questions.0". Code, file names and links stay as
// they are, and any text with no translation falls back to English.
import { lessons, languages, type Lesson, type Language } from "../../data/teaching";
import type { Lang } from "../routes";
import es from "./teaching-data.es.json";
import fr from "./teaching-data.fr.json";

const dicts: Record<string, Record<string, string>> = { es, fr };

function localize<T>(v: T, path: string, dict: Record<string, string>): T {
  if (typeof v === "string") return (dict[path] ?? v) as T;
  if (Array.isArray(v)) return v.map((x, i) => localize(x, `${path}.${i}`, dict)) as T;
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) out[k] = localize(x, path ? `${path}.${k}` : k, dict);
    return out as T;
  }
  return v;
}

export function teachingData(lang: Lang): { lessons: Lesson[]; languages: Language[] } {
  const dict = dicts[lang];
  if (!dict) return { lessons, languages };
  return { lessons: localize(lessons, "lessons", dict), languages: localize(languages, "languages", dict) };
}
