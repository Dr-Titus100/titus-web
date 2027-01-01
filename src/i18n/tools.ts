// The tool cards on the Home and Tools pages, in each language. Names, versions, links and images
// come from src/data/tools.ts. Only the words change here.
import { tools as base } from "../data/tools";
import type { Lang } from "./routes";

type Words = { kind: string; blurb: string; cta: string; more: string; alt: string };

const words: Record<Exclude<Lang, "en">, Record<string, Words>> = {
  es: {
    "titus-humanizer": {
      kind: "Skill",
      blurb: "Reescribe un texto para que parezca escrito por una persona cuidadosa, y puntúa de 0 a 1 los patrones de escritura de IA. La puntuación funciona con textos en inglés.",
      cta: "Probar el Checker",
      more: "Más información",
      alt: "Momentos del recorrido por titus-humanizer: una frase con sus patrones de escritura de IA marcados, la puntuación de un correo de ejemplo, un relato antes y después, los siete modos, una paráfrasis recortada a 300 caracteres y los pasos de instalación",
    },
    "titus-scraper": {
      kind: "Skill",
      blurb: "Estudia un hashtag, un tema o una cuenta pública en publicaciones sociales y noticias, y escribe un informe de estilo periodístico con siete cifras clave. El análisis de sentimiento funciona con textos en inglés.",
      cta: "Pruébalo en tu navegador",
      more: "Más información",
      alt: "Momentos del recorrido por titus-scraper: varias grafías de un hashtag unidas en un solo tema, las cifras clave del informe, el registro de fuentes, los pasos del protocolo al informe, la red de palabras y una comparación de dos temas",
    },
    "Sankofa Snake": {
      kind: "Juego",
      blurb: "Un juego de la serpiente con los colores del kente. Guías una serpiente de bloques de kente tejido para recoger conchas de cauri, y cada nivel añade un mundo nuevo y una regla nueva.",
      cta: "Jugar",
      more: "Ver el código",
      alt: "Momentos del video de Sankofa Snake: el logo del pájaro Sankofa, una serpiente de bloques de kente que recoge cauris, el nivel de la carretera con trotros y taxis, las estrellas de cada nivel y el instrumento de cada mundo",
    },
    "Job Script Helper": {
      kind: "Aplicación web",
      blurb: "Escribe scripts de trabajos de Slurm, PBS y LSF para 14 clústeres, explica un script línea por línea y avisa de los errores que impiden que un trabajo empiece. Funciona en tu navegador. La aplicación está en inglés.",
      cta: "Escribir un script",
      more: "Más información",
      alt: "La página Escribir un script: el formulario del clúster Borah a la izquierda y, a la derecha, un script de Slurm con un aviso de que la cola elegida no tiene GPU",
    },
  },
  fr: {
    "titus-humanizer": {
      kind: "Skill",
      blurb: "Réécrit un texte pour qu'il se lise comme celui d'une personne attentive, et note de 0 à 1 les tics d'écriture des IA. La note fonctionne sur des textes en anglais.",
      cta: "Essayer le Checker",
      more: "En savoir plus",
      alt: "Extraits de la visite de titus-humanizer : une phrase avec ses tics d'écriture d'IA surlignés, la note d'un e-mail d'exemple, une histoire avant et après, les sept modes, une paraphrase réduite à 300 caractères et les étapes d'installation",
    },
    "titus-scraper": {
      kind: "Skill",
      blurb: "Étudie un hashtag, un sujet ou un compte public dans les publications des réseaux sociaux et dans la presse, puis rédige un rapport de style journalistique avec sept chiffres clés. L'analyse de sentiment fonctionne sur des textes en anglais.",
      cta: "L'essayer dans votre navigateur",
      more: "En savoir plus",
      alt: "Extraits de la visite de titus-scraper : plusieurs graphies d'un hashtag réunies en un seul sujet, les chiffres clés du rapport, le registre des sources, les étapes du protocole au rapport, le réseau de mots et la comparaison de deux sujets",
    },
    "Sankofa Snake": {
      kind: "Jeu",
      blurb: "Un jeu du serpent aux couleurs du kente. Vous guidez un serpent de blocs de kente tissé pour ramasser des cauris, et chaque niveau ajoute un nouveau monde et une nouvelle règle.",
      cta: "Jouer",
      more: "Voir le code",
      alt: "Extraits de la vidéo de Sankofa Snake : le logo de l'oiseau Sankofa, un serpent de blocs de kente qui ramasse des cauris, le niveau de la route avec des trotros et des taxis, les étoiles de chaque niveau et l'instrument de chaque monde",
    },
    "Job Script Helper": {
      kind: "Application web",
      blurb: "Écrit des scripts de tâches Slurm, PBS et LSF pour 14 clusters, explique un script ligne par ligne et signale les erreurs qui empêchent une tâche de démarrer. Elle fonctionne dans votre navigateur. L'application est en anglais.",
      cta: "Écrire un script",
      more: "En savoir plus",
      alt: "La page Écrire un script : le formulaire du cluster Borah à gauche et, à droite, un script Slurm avec un avertissement indiquant que la file choisie n'a pas de GPU",
    },
  },
};

export function toolsIn(lang: Lang) {
  if (lang === "en") return base;
  return base.map((t) => {
    const w = words[lang][t.name];
    return { ...t, kind: w.kind, blurb: w.blurb, cta: w.cta, more: { ...t.more, label: w.more }, image: { ...t.image, alt: w.alt } };
  });
}
