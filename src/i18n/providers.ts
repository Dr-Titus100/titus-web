// The Spanish and French text for each AI provider in src/data/providers.ts. Names, hosts, models and
// policy links stay as they are. providersIn(lang) returns the providers with the text in that language.
import { providers, type ProviderId } from "../data/providers";
import type { Lang } from "./routes";

type Words = { keyHint: string; dataNote: string; policyName: string };
const words: Record<Exclude<Lang, "en">, Record<ProviderId, Words>> = {
  es: {
    gemini: {
      keyHint: "Tiene un nivel gratuito. Las claves empiezan por AIza.",
      dataNote: "En el nivel gratuito de Google, Google puede usar tu texto para mejorar sus productos, y personas de Google pueden leerlo. Con una clave de pago, no lo hace. Usa una clave de pago para cualquier texto privado.",
      policyName: "las condiciones de la API de Gemini",
    },
    anthropic: {
      keyHint: "Las claves empiezan por sk-ant-.",
      dataNote: "Anthropic no entrena sus modelos con las solicitudes a la API por defecto. Cada solicitud se cobra en tu cuenta.",
      policyName: "la política de privacidad de Anthropic",
    },
    openai: {
      keyHint: "Las claves empiezan por sk-. Puedes escribir cualquier modelo que tenga tu cuenta.",
      dataNote: "OpenAI no entrena sus modelos con las solicitudes a la API por defecto. Cada solicitud se cobra en tu cuenta.",
      policyName: "la política de privacidad de OpenAI",
    },
  },
  fr: {
    gemini: {
      keyHint: "Offre gratuite disponible. Les clés commencent par AIza.",
      dataNote: "Avec l'offre gratuite de Google, Google peut utiliser votre texte pour améliorer ses produits, et des employés de Google peuvent le lire. Avec une clé payante, ce n'est pas le cas. Utilisez une clé payante pour tout texte privé.",
      policyName: "les conditions de l'API Gemini",
    },
    anthropic: {
      keyHint: "Les clés commencent par sk-ant-.",
      dataNote: "Par défaut, Anthropic n'entraîne pas ses modèles sur les requêtes faites à l'API. Chaque requête est facturée sur votre compte.",
      policyName: "la politique de confidentialité d'Anthropic",
    },
    openai: {
      keyHint: "Les clés commencent par sk-. Vous pouvez saisir n'importe quel modèle de votre compte.",
      dataNote: "Par défaut, OpenAI n'entraîne pas ses modèles sur les requêtes faites à l'API. Chaque requête est facturée sur votre compte.",
      policyName: "la politique de confidentialité d'OpenAI",
    },
  },
};

export function providersIn(lang: Lang): typeof providers {
  if (lang === "en") return providers;
  return Object.fromEntries(Object.entries(providers).map(([id, p]) => [id, { ...p, ...words[lang][id as ProviderId] }])) as typeof providers;
}
