// The words the Scraper scripts write into the page (Try it and Plan a study), in English, Spanish
// and French. Each script picks the set for the page's own language. Code, commands and the sample
// posts stay in English, since the tool reads English text.
type Lang = "en" | "es" | "fr";

export const pageLang = (): Lang => {
  const l = (typeof document !== "undefined" ? document.documentElement.lang : "en").slice(0, 2);
  return l === "es" || l === "fr" ? l : "en";
};

const locale = { en: "en-US", es: "es-ES", fr: "fr-FR" };

function base(lang: Lang) {
  const nf = (n: number) => n.toLocaleString(locale[lang]).replace(/\u202f|\u00a0/g, " ");
  const pct = (x: number) => (Number.isFinite(x) ? (lang === "fr" ? `${Math.round(x * 100)} %` : `${Math.round(x * 100)}%`) : lang === "en" ? "n/a" : "n. d.");
  const dec = (x: number, d = 2) => (lang === "en" ? x.toFixed(d) : x.toFixed(d).replace(".", ","));
  const and = { en: "and", es: "y", fr: "et" }[lang];
  const list = (xs: string[], word = and) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} ${word} ${xs[xs.length - 1]}` : xs[0] ?? "");
  return { nf, pct, dec, list };
}

// Match types, roles, tones and statuses as the tables show them.
const words = {
  en: { hashtag: "hashtag", phrase: "phrase", counter: "counter", exclude: "exclude", main: "main", "false match": "false match", positive: "positive", neutral: "neutral", negative: "negative", "off topic": "off topic", kept: "kept", duplicate: "duplicate", "no match": "no match" },
  es: { hashtag: "hashtag", phrase: "frase", counter: "contrahashtag", exclude: "exclusión", main: "principal", "false match": "coincidencia falsa", positive: "positivo", neutral: "neutro", negative: "negativo", "off topic": "fuera del tema", kept: "se queda", duplicate: "duplicado", "no match": "sin coincidencia" },
  fr: { hashtag: "hashtag", phrase: "expression", counter: "contre-hashtag", exclude: "exclusion", main: "principal", "false match": "fausse correspondance", positive: "positif", neutral: "neutre", negative: "négatif", "off topic": "hors sujet", kept: "gardé", duplicate: "doublon", "no match": "aucune correspondance" },
} as const;

export function msgs(lang: Lang = pageLang()) {
  const b = base(lang);
  const w = (k: string) => (words[lang] as Record<string, string>)[k] ?? k;
  return { lang, ...b, w, try: tryMsgs(lang, b), study: studyMsgs(lang, b), plan: planMsgs(lang, b) };
}

type B = ReturnType<typeof base>;

function tryMsgs(lang: Lang, { nf, pct }: B) {
  const bins = {
    en: { day: "day", week: "week", month: "month" },
    es: { day: "día", week: "semana", month: "mes" },
    fr: { day: "jour", week: "semaine", month: "mois" },
  }[lang] as Record<string, string>;
  const T = {
    en: {
      tooBig: "That file is over 25 MB. Try a smaller sample.",
      needRows: "The file needs a header row and at least one post.",
      none: "None",
      read: (rows: number, cols: number, name: string) => `Read ${nf(rows)} rows and ${cols} columns from ${name}. Nothing left your computer.`,
      chooseCsv: "Choose a CSV file first.",
      pasteFirst: "Paste some posts first, or load the sample posts.",
      typeValue: "Type the hashtag or topic to look for.",
      reading: "Reading the posts...",
      done: (k: number, n: number) => `Done. ${nf(k)} of ${nf(n)} posts match the query.`,
      noMatch: "No post matches the query. Check the spelling, or add an alias.",
      stats: ["Posts read", "Exact duplicates merged", "Matched by hashtag", "Matched by phrase", "Counter-tag matches", "False matches removed", "Off topic"],
      all: "All matched posts", mainOnly: "Main matches only", counterOnly: "Counter-tag matches only",
      range: (p: number, lo: number, hi: number) => `${pct(p)} (${pct(lo)} to ${pct(hi)})`,
      toneBar: (a: number, b: number, c: number) => `${pct(a)} negative, ${pct(b)} neutral, ${pct(c)} positive`,
      wide: (n: number) => `With ${nf(n)} posts the intervals are wide. A share is only clearly different from another when their intervals don't overlap.`,
      overlapNote: "A share is only clearly different from another when their intervals don't overlap.",
      bin: (bin: string) => `Posts per ${bin}, counting duplicates, and mean tone per ${bin} (VADER compound score, from -1 to 1).`,
      volLabel: (bin: string, start: string, max: number) => `Posts per ${bin}. The busiest ${bin} began ${start} with ${max} posts.`,
      toneLabel: (bin: string) => `Mean tone per ${bin}`,
      posts: "posts",
      cloud: (n: number, top: string) => `Word cloud of the ${n} most used words. The largest is ${top}.`,
      net: (n: number, e: number, from: string, to: string) => `Word network with ${n} words and ${e} arrows. The strongest arrow runs from ${from} to ${to}.`,
      flow: (from: string, to: string) => `${from}, then ${to}`,
      first60: (n: number) => `The first 60 of ${nf(n)} posts, matches first. The download has them all.`,
      noneWord: "none",
    },
    es: {
      tooBig: "Ese archivo pasa de 25 MB. Prueba con una muestra más pequeña.",
      needRows: "El archivo necesita una fila de encabezado y al menos una publicación.",
      none: "Ninguna",
      read: (rows: number, cols: number, name: string) => `Se leyeron ${nf(rows)} filas y ${cols} columnas de ${name}. Nada salió de tu computadora.`,
      chooseCsv: "Elige primero un archivo CSV.",
      pasteFirst: "Pega primero algunas publicaciones o carga las publicaciones de ejemplo.",
      typeValue: "Escribe el hashtag o el tema que buscas.",
      reading: "Leyendo las publicaciones...",
      done: (k: number, n: number) => `Listo. ${nf(k)} de ${nf(n)} publicaciones coinciden con la búsqueda.`,
      noMatch: "Ninguna publicación coincide con la búsqueda. Revisa la grafía o añade un alias.",
      stats: ["Publicaciones leídas", "Duplicados exactos unidos", "Coincidencias por hashtag", "Coincidencias por frase", "Coincidencias por contrahashtag", "Coincidencias falsas quitadas", "Fuera del tema"],
      all: "Todas las publicaciones que coinciden", mainOnly: "Solo las coincidencias principales", counterOnly: "Solo las coincidencias por contrahashtag",
      range: (p: number, lo: number, hi: number) => `${pct(p)} (de ${pct(lo)} a ${pct(hi)})`,
      toneBar: (a: number, b: number, c: number) => `${pct(a)} negativo, ${pct(b)} neutro, ${pct(c)} positivo`,
      wide: (n: number) => `Con ${nf(n)} publicaciones los intervalos son amplios. Una proporción solo se distingue con claridad de otra cuando sus intervalos no se solapan.`,
      overlapNote: "Una proporción solo se distingue con claridad de otra cuando sus intervalos no se solapan.",
      bin: (bin: string) => `Publicaciones por ${bin}, contando los duplicados, y tono medio por ${bin} (puntuación compuesta de VADER, de -1 a 1).`,
      volLabel: (bin: string, start: string, max: number) => `Publicaciones por ${bin}. El periodo con más actividad empezó el ${start} con ${max} publicaciones.`,
      toneLabel: (bin: string) => `Tono medio por ${bin}`,
      posts: "publicaciones",
      cloud: (n: number, top: string) => `Nube con las ${n} palabras más usadas. La más grande es ${top}.`,
      net: (n: number, e: number, from: string, to: string) => `Red de palabras con ${n} palabras y ${e} flechas. La flecha más fuerte va de ${from} a ${to}.`,
      flow: (from: string, to: string) => `${from}, después ${to}`,
      first60: (n: number) => `Las primeras 60 de ${nf(n)} publicaciones, primero las que coinciden. La descarga las tiene todas.`,
      noneWord: "ninguna",
    },
    fr: {
      tooBig: "Ce fichier dépasse 25 Mo. Essayez un échantillon plus petit.",
      needRows: "Le fichier doit avoir une ligne d'en-tête et au moins une publication.",
      none: "Aucune",
      read: (rows: number, cols: number, name: string) => `${nf(rows)} lignes et ${cols} colonnes lues dans ${name}. Rien n'a quitté votre ordinateur.`,
      chooseCsv: "Choisissez d'abord un fichier CSV.",
      pasteFirst: "Collez d'abord des publications, ou chargez les publications d'exemple.",
      typeValue: "Tapez le hashtag ou le sujet à chercher.",
      reading: "Lecture des publications...",
      done: (k: number, n: number) => `Terminé. ${nf(k)} publications sur ${nf(n)} correspondent à la requête.`,
      noMatch: "Aucune publication ne correspond à la requête. Vérifiez l'orthographe ou ajoutez un alias.",
      stats: ["Publications lues", "Doublons exacts fusionnés", "Correspondances par hashtag", "Correspondances par expression", "Correspondances par contre-hashtag", "Fausses correspondances retirées", "Hors sujet"],
      all: "Toutes les publications retenues", mainOnly: "Correspondances principales seulement", counterOnly: "Correspondances par contre-hashtag seulement",
      range: (p: number, lo: number, hi: number) => `${pct(p)} (de ${pct(lo)} à ${pct(hi)})`,
      toneBar: (a: number, b: number, c: number) => `${pct(a)} négatif, ${pct(b)} neutre, ${pct(c)} positif`,
      wide: (n: number) => `Avec ${nf(n)} publications, les intervalles sont larges. Une part ne se distingue nettement d'une autre que si leurs intervalles ne se chevauchent pas.`,
      overlapNote: "Une part ne se distingue nettement d'une autre que si leurs intervalles ne se chevauchent pas.",
      bin: (bin: string) => `Publications par ${bin}, doublons compris, et tonalité moyenne par ${bin} (score composé de VADER, de -1 à 1).`,
      volLabel: (bin: string, start: string, max: number) => `Publications par ${bin}. La période la plus active a commencé le ${start} avec ${max} publications.`,
      toneLabel: (bin: string) => `Tonalité moyenne par ${bin}`,
      posts: "publications",
      cloud: (n: number, top: string) => `Nuage des ${n} mots les plus utilisés. Le plus grand est ${top}.`,
      net: (n: number, e: number, from: string, to: string) => `Réseau de ${n} mots et ${e} flèches. La flèche la plus forte va de ${from} à ${to}.`,
      flow: (from: string, to: string) => `${from}, puis ${to}`,
      first60: (n: number) => `Les 60 premières publications sur ${nf(n)}, les correspondances d'abord. Le téléchargement les contient toutes.`,
      noneWord: "aucun",
    },
  }[lang];
  return { ...T, binName: (bin: string) => bins[bin] ?? bin };
}

function studyMsgs(lang: Lang, { pct, list }: B) {
  type S = { n: number; k: number; p: number; lo: number; hi: number };
  const ci = {
    en: (s: S) => `${pct(s.p)} (${s.k} of ${s.n}, 95% interval ${pct(s.lo)} to ${pct(s.hi)})`,
    es: (s: S) => `${pct(s.p)} (${s.k} de ${s.n}, intervalo del 95% de ${pct(s.lo)} a ${pct(s.hi)})`,
    fr: (s: S) => `${pct(s.p)} (${s.k} sur ${s.n}, intervalle à 95 % de ${pct(s.lo)} à ${pct(s.hi)})`,
  }[lang];
  const T = {
    en: {
      typePost: "Type a post, or pick one of the examples.",
      dropped: (hit: string) => `Dropped as a false match, because it contains "${hit}" from the false-match list.`,
      keptTag: (r: string) => `Kept. It uses the hashtag ${r}.`,
      keptPhrase: (r: string) => `Kept. It uses the phrase "${r}".`,
      keptCounter: (r: string) => `Kept as a counter post, through ${r}. The tool keeps these apart from the main posts.`,
      notCollected: "Not collected. Nothing in the dictionary matches it.",
      funnel: ["Posts the search returned", "Exact duplicates merged", "False matches removed", "Posts that match nothing removed", "Posts kept for analysis"],
      types: (k: number, h: number, p: number, c: number) => `Of the ${k} kept posts, ${h} matched a hashtag, ${p} matched a phrase and ${c} matched a counter-tag.`,
      keptAs: (t: string) => `kept (${t})`,
      yourLabel: (n: number) => `Your label for post ${n}`,
      choose: "Choose",
      labelFew: "Label a few posts yourself to see how often VADER agrees with you.",
      agree: (k: number, same: number, share: string, miss: number[]) => `You labelled ${k} ${k === 1 ? "post" : "posts"}. VADER agrees with you on ${same} of them (${share}).${miss.length ? ` It disagrees on post ${miss.join(", ")}.` : ""}`,
      noPosts: "no posts",
      positive: "Positive", negative: "Negative", before: "Before 6 April", after: "From 6 April", main: "Main posts", counter: "Counter posts",
      h1: (a: S, b: S, ov: boolean) => `Main posts: positive ${ci(a)}, negative ${ci(b)}. ${ov ? "The intervals overlap, so this sample can't separate the two shares." : a.p > b.p ? "The intervals don't overlap, so the data support the hypothesis." : "The intervals don't overlap, and negative posts are the larger share, so the data go against the hypothesis."}`,
      h2: (a: S, b: S, ov: boolean) => `Positive posts before the first lane opened: ${ci(a)}. From the opening on: ${ci(b)}. ${ov ? "The intervals overlap, so this sample can't tell the two periods apart." : b.p > a.p ? "The intervals don't overlap, so tone rose after the opening." : "The intervals don't overlap, and tone fell after the opening."}`,
      h3: (a: S, b: S, ov: boolean) => `Positive share in main posts: ${ci(a)}. In #NoBikeLanes posts: ${ci(b)}. ${ov ? "The intervals overlap." : "The intervals don't overlap, so the two camps differ in tone."}`,
      words: (ws: string[]) => (ws.length ? list(ws.map((t) => `"${t}"`)) : "none"),
      findings: (f: Findings) => [
        `We searched Bluesky, Mastodon and news sites for #CityBikeLanes, its aliases and the counter-tag #NoBikeLanes from 1 March to 30 April 2026. The search returned ${f.total} posts. Cleaning removed ${f.removed}, which left ${f.kept}: ${f.main} main posts and ${f.counter} counter posts.`,
        `In the main posts, ${pct(f.posMain.p)} were positive (95% interval ${pct(f.posMain.lo)} to ${pct(f.posMain.hi)}) and ${pct(f.negMain.p)} were negative (${pct(f.negMain.lo)} to ${pct(f.negMain.hi)}). ${f.ov1 ? "The intervals overlap, so the first hypothesis isn't supported at this sample size." : f.posMain.p > f.negMain.p ? "The intervals don't overlap, which supports the first hypothesis." : "The negative share is larger, which goes against the first hypothesis."}`,
        `The positive share was ${pct(f.posBefore.p)} before the first section opened on 6 April and ${pct(f.posAfter.p)} from that day on. ${f.ov2 ? "The intervals overlap, so the second hypothesis needs more posts before anyone can call it." : f.posAfter.p > f.posBefore.p ? "The intervals don't overlap, which supports the second hypothesis." : "The share fell, which goes against the second hypothesis."}`,
        `Counter posts were positive ${pct(f.posCounter.p)} of the time. Before the opening, the most common words were ${f.wBefore}. From the opening on, they were ${f.wAfter}.`,
        "Limits: the posts are made up for this lesson, the sample is small, VADER scores single words and misses sarcasm, and posts on social media don't stand for everyone in the city.",
      ],
      target: "the Harbour Road bike lanes",
      filled: "The planner at the top of the page now holds this study. Its commands are in the Commands card.",
      hyp: (who: string, m: string, c: string) => `Among ${who}, ${m} ${c}.`,
      nul: (who: string, m: string, i: number) => `The null hypothesis says there is no difference: among ${who}, ${m} is the same ${["as the share of negative posts", "before and after the opening", "as in counter-tag posts"][i]}.`,
      allDone: "Every check is done. The study is ready to collect.",
      left: (n: number, t: number) => `${n} of ${t} checks still to do before you collect anything.`,
    },
    es: {
      typePost: "Escribe una publicación o elige uno de los ejemplos.",
      dropped: (hit: string) => `Descartada como coincidencia falsa, porque contiene "${hit}", de la lista de coincidencias falsas.`,
      keptTag: (r: string) => `Se queda. Usa el hashtag ${r}.`,
      keptPhrase: (r: string) => `Se queda. Usa la frase "${r}".`,
      keptCounter: (r: string) => `Se queda como publicación contraria, por ${r}. La herramienta las mantiene aparte de las publicaciones principales.`,
      notCollected: "No se recoge. Nada del diccionario coincide con ella.",
      funnel: ["Publicaciones que devolvió la búsqueda", "Duplicados exactos unidos", "Coincidencias falsas quitadas", "Publicaciones sin ninguna coincidencia quitadas", "Publicaciones que quedan para el análisis"],
      types: (k: number, h: number, p: number, c: number) => `De las ${k} publicaciones que quedan, ${h} coincidieron por un hashtag, ${p} por una frase y ${c} por un contrahashtag.`,
      keptAs: (t: string) => `se queda (${t})`,
      yourLabel: (n: number) => `Tu etiqueta para la publicación ${n}`,
      choose: "Elegir",
      labelFew: "Etiqueta tú algunas publicaciones para ver con qué frecuencia VADER coincide contigo.",
      agree: (k: number, same: number, share: string, miss: number[]) => `Etiquetaste ${k} ${k === 1 ? "publicación" : "publicaciones"}. VADER coincide contigo en ${same} (${share}).${miss.length ? ` No coincide en ${miss.length === 1 ? "la publicación" : "las publicaciones"} ${miss.join(", ")}.` : ""}`,
      noPosts: "sin publicaciones",
      positive: "Positivas", negative: "Negativas", before: "Antes del 6 de abril", after: "Desde el 6 de abril", main: "Publicaciones principales", counter: "Publicaciones contrarias",
      h1: (a: S, b: S, ov: boolean) => `Publicaciones principales: positivas ${ci(a)}, negativas ${ci(b)}. ${ov ? "Los intervalos se solapan, así que esta muestra no puede separar las dos proporciones." : a.p > b.p ? "Los intervalos no se solapan, así que los datos apoyan la hipótesis." : "Los intervalos no se solapan y las publicaciones negativas son la proporción mayor, así que los datos van en contra de la hipótesis."}`,
      h2: (a: S, b: S, ov: boolean) => `Publicaciones positivas antes de que se abriera el primer carril: ${ci(a)}. Desde la apertura: ${ci(b)}. ${ov ? "Los intervalos se solapan, así que esta muestra no puede distinguir los dos periodos." : b.p > a.p ? "Los intervalos no se solapan, así que el tono subió tras la apertura." : "Los intervalos no se solapan y el tono bajó tras la apertura."}`,
      h3: (a: S, b: S, ov: boolean) => `Proporción positiva en las publicaciones principales: ${ci(a)}. En las publicaciones con #NoBikeLanes: ${ci(b)}. ${ov ? "Los intervalos se solapan." : "Los intervalos no se solapan, así que los dos bandos difieren en el tono."}`,
      words: (ws: string[]) => (ws.length ? list(ws.map((t) => `"${t}"`)) : "ninguna"),
      findings: (f: Findings) => [
        `Buscamos en Bluesky, Mastodon y sitios de noticias #CityBikeLanes, sus alias y el contrahashtag #NoBikeLanes del 1 de marzo al 30 de abril de 2026. La búsqueda devolvió ${f.total} publicaciones. La limpieza quitó ${f.removed}, y quedaron ${f.kept}: ${f.main} publicaciones principales y ${f.counter} contrarias.`,
        `En las publicaciones principales, el ${pct(f.posMain.p)} eran positivas (intervalo del 95% de ${pct(f.posMain.lo)} a ${pct(f.posMain.hi)}) y el ${pct(f.negMain.p)} negativas (de ${pct(f.negMain.lo)} a ${pct(f.negMain.hi)}). ${f.ov1 ? "Los intervalos se solapan, así que con esta muestra la primera hipótesis no queda respaldada." : f.posMain.p > f.negMain.p ? "Los intervalos no se solapan, lo que apoya la primera hipótesis." : "La proporción negativa es mayor, lo que va en contra de la primera hipótesis."}`,
        `La proporción positiva fue del ${pct(f.posBefore.p)} antes de que se abriera el primer tramo el 6 de abril y del ${pct(f.posAfter.p)} desde ese día. ${f.ov2 ? "Los intervalos se solapan, así que la segunda hipótesis necesita más publicaciones antes de que nadie pueda decidir." : f.posAfter.p > f.posBefore.p ? "Los intervalos no se solapan, lo que apoya la segunda hipótesis." : "La proporción bajó, lo que va en contra de la segunda hipótesis."}`,
        `Las publicaciones contrarias fueron positivas el ${pct(f.posCounter.p)} de las veces. Antes de la apertura, las palabras más comunes fueron ${f.wBefore}. Desde la apertura, fueron ${f.wAfter}.`,
        "Límites: las publicaciones son inventadas para esta lección, la muestra es pequeña, VADER puntúa palabras sueltas y no capta el sarcasmo, y las publicaciones en redes sociales no representan a toda la ciudad.",
      ],
      target: "los carriles bici de Harbour Road",
      filled: "El planificador de arriba de la página ya tiene este estudio. Sus comandos están en la tarjeta Comandos.",
      hyp: (who: string, m: string, c: string) => `Entre ${who}, ${m} ${c}.`,
      nul: (who: string, m: string, i: number) => `La hipótesis nula dice que no hay diferencia: entre ${who}, ${m} es igual ${["que la proporción de publicaciones negativas", "antes y después de la apertura", "que en las publicaciones con contrahashtag"][i]}.`,
      allDone: "Todas las comprobaciones están hechas. El estudio está listo para recoger.",
      left: (n: number, t: number) => `Faltan ${n} de ${t} comprobaciones antes de recoger nada.`,
    },
    fr: {
      typePost: "Tapez une publication, ou choisissez un des exemples.",
      dropped: (hit: string) => `Écartée comme fausse correspondance, car elle contient "${hit}", de la liste des fausses correspondances.`,
      keptTag: (r: string) => `Gardée. Elle emploie le hashtag ${r}.`,
      keptPhrase: (r: string) => `Gardée. Elle emploie l'expression "${r}".`,
      keptCounter: (r: string) => `Gardée comme publication du camp opposé, par ${r}. L'outil les garde à part des publications principales.`,
      notCollected: "Pas collectée. Rien dans le dictionnaire ne lui correspond.",
      funnel: ["Publications renvoyées par la recherche", "Doublons exacts fusionnés", "Fausses correspondances retirées", "Publications sans correspondance retirées", "Publications gardées pour l'analyse"],
      types: (k: number, h: number, p: number, c: number) => `Sur les ${k} publications gardées, ${h} correspondent à un hashtag, ${p} à une expression et ${c} à un contre-hashtag.`,
      keptAs: (t: string) => `gardée (${t})`,
      yourLabel: (n: number) => `Votre étiquette pour la publication ${n}`,
      choose: "Choisir",
      labelFew: "Étiquetez vous-même quelques publications pour voir à quelle fréquence VADER est d'accord avec vous.",
      agree: (k: number, same: number, share: string, miss: number[]) => `Vous avez étiqueté ${k} ${k === 1 ? "publication" : "publications"}. VADER est d'accord avec vous sur ${same} d'entre elles (${share}).${miss.length ? ` Il n'est pas d'accord sur ${miss.length === 1 ? "la publication" : "les publications"} ${miss.join(", ")}.` : ""}`,
      noPosts: "aucune publication",
      positive: "Positives", negative: "Négatives", before: "Avant le 6 avril", after: "À partir du 6 avril", main: "Publications principales", counter: "Publications opposées",
      h1: (a: S, b: S, ov: boolean) => `Publications principales : positives ${ci(a)}, négatives ${ci(b)}. ${ov ? "Les intervalles se chevauchent, donc cet échantillon ne peut pas séparer les deux parts." : a.p > b.p ? "Les intervalles ne se chevauchent pas, donc les données soutiennent l'hypothèse." : "Les intervalles ne se chevauchent pas et les publications négatives sont les plus nombreuses, donc les données vont contre l'hypothèse."}`,
      h2: (a: S, b: S, ov: boolean) => `Publications positives avant l'ouverture de la première piste : ${ci(a)}. À partir de l'ouverture : ${ci(b)}. ${ov ? "Les intervalles se chevauchent, donc cet échantillon ne peut pas distinguer les deux périodes." : b.p > a.p ? "Les intervalles ne se chevauchent pas, donc la tonalité a monté après l'ouverture." : "Les intervalles ne se chevauchent pas, et la tonalité a baissé après l'ouverture."}`,
      h3: (a: S, b: S, ov: boolean) => `Part positive dans les publications principales : ${ci(a)}. Dans les publications #NoBikeLanes : ${ci(b)}. ${ov ? "Les intervalles se chevauchent." : "Les intervalles ne se chevauchent pas, donc les deux camps diffèrent par la tonalité."}`,
      words: (ws: string[]) => (ws.length ? list(ws.map((t) => `"${t}"`)) : "aucun"),
      findings: (f: Findings) => [
        `Nous avons cherché sur Bluesky, Mastodon et des sites d'actualité #CityBikeLanes, ses alias et le contre-hashtag #NoBikeLanes du 1er mars au 30 avril 2026. La recherche a renvoyé ${f.total} publications. Le nettoyage en a retiré ${f.removed}, et il en reste ${f.kept} : ${f.main} publications principales et ${f.counter} publications opposées.`,
        `Dans les publications principales, ${pct(f.posMain.p)} étaient positives (intervalle à 95 % de ${pct(f.posMain.lo)} à ${pct(f.posMain.hi)}) et ${pct(f.negMain.p)} négatives (de ${pct(f.negMain.lo)} à ${pct(f.negMain.hi)}). ${f.ov1 ? "Les intervalles se chevauchent, donc la première hypothèse n'est pas soutenue avec cet échantillon." : f.posMain.p > f.negMain.p ? "Les intervalles ne se chevauchent pas, ce qui soutient la première hypothèse." : "La part négative est la plus grande, ce qui va contre la première hypothèse."}`,
        `La part positive était de ${pct(f.posBefore.p)} avant l'ouverture du premier tronçon le 6 avril et de ${pct(f.posAfter.p)} à partir de ce jour. ${f.ov2 ? "Les intervalles se chevauchent, donc la deuxième hypothèse demande plus de publications avant de pouvoir trancher." : f.posAfter.p > f.posBefore.p ? "Les intervalles ne se chevauchent pas, ce qui soutient la deuxième hypothèse." : "La part a baissé, ce qui va contre la deuxième hypothèse."}`,
        `Les publications opposées étaient positives dans ${pct(f.posCounter.p)} des cas. Avant l'ouverture, les mots les plus courants étaient ${f.wBefore}. À partir de l'ouverture, c'étaient ${f.wAfter}.`,
        "Limites : les publications sont inventées pour cette leçon, l'échantillon est petit, VADER note des mots isolés et ne repère pas l'ironie, et les publications sur les réseaux sociaux ne représentent pas toute la ville.",
      ],
      target: "les pistes cyclables de Harbour Road",
      filled: "Le planificateur en haut de la page contient maintenant cette étude. Ses commandes sont dans la carte Commandes.",
      hyp: (who: string, m: string, c: string) => `Parmi ${who}, ${m} ${c}.`,
      nul: (who: string, m: string, i: number) => `L'hypothèse nulle dit qu'il n'y a pas d'écart : parmi ${who}, ${m} est la même ${["que la part des publications négatives", "avant et après l'ouverture", "que dans les publications avec contre-hashtag"][i]}.`,
      allDone: "Toutes les vérifications sont faites. L'étude est prête pour la collecte.",
      left: (n: number, t: number) => `Il reste ${n} vérifications sur ${t} avant de collecter quoi que ce soit.`,
    },
  }[lang];
  return T;
}

export interface Findings {
  total: number; removed: number; kept: number; main: number; counter: number;
  posMain: { p: number; lo: number; hi: number }; negMain: { p: number; lo: number; hi: number };
  posBefore: { p: number }; posAfter: { p: number }; posCounter: { p: number };
  ov1: boolean; ov2: boolean; wBefore: string; wAfter: string;
}

export interface PlanAsk {
  kind: string; value: string; aliases: string[]; sources: string[]; countries: string[]; sites: string[];
  since: string; until: string; counter: string[]; exclude: string[]; maxPosts: string; stance: string;
  ethics: string; ethicsRef: string; formats: string[]; full: boolean;
}

function planMsgs(lang: Lang, { list }: B) {
  const T = {
    en: {
      names: { bluesky: "Bluesky", mastodon: "Mastodon", youtube: "YouTube", reddit: "Reddit", gdelt: "GDELT", nytimes: "The New York Times API", guardian: "The Guardian API", news: "world news outlets", blogs: "blogs" } as Record<string, string>,
      restricted: {
        reddit: "Reddit: research use needs approval through Reddit for Researchers. Set basis to platform and put its reference in approval_ref. Its items stay out of the models and what Claude or ChatGPT reads. Reddit starts removing Data API access on 12 January 2027.",
        youtube: "YouTube: set basis to ethics or platform and put the name of whoever approved this use in approval_ref. The tool deletes YouTube items 30 days after collection, and the tone, stance and topic models skip them unless YouTube itself approves the youtube-metrics row.",
        guardian: "The Guardian API: only under a written licence from the Guardian that allows this study. Set basis to licence and name the licence in approval_ref. Its items stay out of the models and what Claude or ChatGPT reads. Guardian items are deleted 24 hours after collection.",
        nytimes: "The New York Times API: set basis to ethics or licence and put the name of whoever approved this use in approval_ref. Its terms forbid using the content to train AI, so NYT items stay out of what Claude or ChatGPT reads.",
      } as Record<string, string>,
      reviewer: "Your Name",
      typeUser: "Type the account to study, such as user@mastodon.social.",
      typeKind: (k: string) => `Type the ${k} to study.`,
      kinds: { hashtag: "hashtag", topic: "topic" } as Record<string, string>,
      pickSource: "Pick at least one source.",
      newsNeeds: "World news needs at least one country or site.",
      dates: "The start date is after the end date.",
      why: "A study of one account needs a reason it is a public figure, organisation or outlet.",
      pending: "collect stops until the ethics review is recorded as approved, exempt or not-human-subjects, with a reference. Rerun init with --ethics when the decision arrives.",
      addRef: "Add the ethics reference: the board, the number and the date, or who decided and when. Never make one up.",
      presets: (ns: string[]) => `init writes ready-made approvals for ${ns.join(", ")}, with basis=operator and the conditions that come with them. Each approval ends 365 days after its date_checked.`,
      mastodon: "Mastodon: each server has its own row, and --approve mastodon approves the four default servers. Posts count in the figures but stay out of what Claude or ChatGPT reads unless you run digest --include-mastodon.",
      manual: (n: string) => `${n}: read its terms and approve its row by hand, with basis=operator for your own reading.`,
      news: (cs: string[]) => `World news: init lists the news source and each outlet${cs.length ? ` for ${cs.join(", ")}` : ""} as rows. Approve the news row and the outlets whose terms you have read. robots.txt is not permission. Headlines-only outlets and outlets whose AI use is unknown stay out of what Claude or ChatGPT reads, and the Sources tab marks each one.`,
      keys: (n: string, ks: string[]) => `${n} needs ${ks.join(" and ")}. Without it, the run skips ${n} and says so in access_report.md.`,
      ask: (a: PlanAsk) => {
        const what = a.kind === "user" ? `the public account ${a.value || "ACCOUNT"}` : a.kind === "topic" ? `the topic "${a.value || "TOPIC"}"` : `${a.value || "#HASHTAG"}`;
        const parts = [`Use titus-scraper to study ${what}`];
        if (a.aliases.length) parts.push(`, including ${a.aliases.join(", ")}`);
        parts.push(` on ${a.sources.join(", ") || "the default sources"}`);
        if (a.countries.length) parts.push(` and the news outlets of ${a.countries.join(", ")}`);
        if (a.sites.length) parts.push(`${a.countries.length ? " plus" : " and the news sites"} ${a.sites.join(", ")}`);
        parts.push(` from ${a.since} to ${a.until}.`);
        if (a.counter.length) parts.push(` Keep ${a.counter.join(", ")} as ${a.counter.length > 1 ? "counter-tags" : "a counter-tag"} and report ${a.counter.length > 1 ? "them" : "it"} apart.`);
        if (a.exclude.length) parts.push(` Drop posts that mention ${a.exclude.map((x) => `"${x}"`).join(" or ")}, which are false matches.`);
        if (a.maxPosts) parts.push(` I need about ${a.maxPosts} posts in total.`);
        if (a.stance) parts.push(` Measure stance toward ${a.stance}.`);
        parts.push(a.ethics === "pending" ? " The ethics review is still pending." : ` The study is ${a.ethics === "not-human-subjects" ? "not human-subjects research" : a.ethics}${a.ethicsRef ? ` (${a.ethicsRef})` : ""}.`);
        parts.push(` Give me the report as ${(a.formats.length ? a.formats : ["pdf"]).map((f) => f.toUpperCase()).join(" and ")}${a.full ? ", with the full analysis report" : ""}.`);
        return parts.join("");
      },
    },
    es: {
      names: { bluesky: "Bluesky", mastodon: "Mastodon", youtube: "YouTube", reddit: "Reddit", gdelt: "GDELT", nytimes: "la API del New York Times", guardian: "la API de The Guardian", news: "medios de noticias del mundo", blogs: "blogs" } as Record<string, string>,
      restricted: {
        reddit: "Reddit: el uso para investigación necesita aprobación por medio de Reddit for Researchers. Pon basis en platform y su referencia en approval_ref. Sus elementos quedan fuera de los modelos y de lo que lee Claude o ChatGPT. Reddit empieza a retirar el acceso a su Data API el 12 de enero de 2027.",
        youtube: "YouTube: pon basis en ethics o platform y el nombre de quien aprobó este uso en approval_ref. La herramienta borra los elementos de YouTube 30 días después de la recogida, y los modelos de tono, postura y temas los omiten salvo que la propia YouTube apruebe la fila youtube-metrics.",
        guardian: "La API de The Guardian: solo con una licencia escrita de The Guardian que permita este estudio. Pon basis en licence y nombra la licencia en approval_ref. Sus elementos quedan fuera de los modelos y de lo que lee Claude o ChatGPT. Los elementos de The Guardian se borran 24 horas después de la recogida.",
        nytimes: "La API del New York Times: pon basis en ethics o licence y el nombre de quien aprobó este uso en approval_ref. Sus condiciones prohíben usar el contenido para entrenar IA, así que los elementos del NYT quedan fuera de lo que lee Claude o ChatGPT.",
      } as Record<string, string>,
      reviewer: "Tu nombre",
      typeUser: "Escribe la cuenta que quieres estudiar, como user@mastodon.social.",
      typeKind: (k: string) => `Escribe el ${k} que quieres estudiar.`,
      kinds: { hashtag: "hashtag", topic: "tema" } as Record<string, string>,
      pickSource: "Elige al menos una fuente.",
      newsNeeds: "Las noticias del mundo necesitan al menos un país o un sitio.",
      dates: "La fecha de inicio es posterior a la fecha de fin.",
      why: "El estudio de una sola cuenta necesita un motivo por el que es una figura pública, una organización o un medio.",
      pending: "collect se detiene hasta que la revisión ética quede registrada como approved, exempt o not-human-subjects, con una referencia. Vuelve a ejecutar init con --ethics cuando llegue la decisión.",
      addRef: "Añade la referencia ética: el comité, el número y la fecha, o quién decidió y cuándo. Nunca te la inventes.",
      presets: (ns: string[]) => `init escribe aprobaciones ya preparadas para ${ns.join(", ")}, con basis=operator y las condiciones que las acompañan. Cada aprobación vence 365 días después de su date_checked.`,
      mastodon: "Mastodon: cada servidor tiene su propia fila, y --approve mastodon aprueba los cuatro servidores por defecto. Las publicaciones cuentan en las figuras, pero quedan fuera de lo que lee Claude o ChatGPT salvo que ejecutes digest --include-mastodon.",
      manual: (n: string) => `${n}: lee sus condiciones y aprueba su fila a mano, con basis=operator si te basas en tu propia lectura.`,
      news: (cs: string[]) => `Noticias del mundo: init lista como filas la fuente de noticias y cada medio${cs.length ? ` de ${cs.join(", ")}` : ""}. Aprueba la fila de noticias y los medios cuyas condiciones hayas leído. robots.txt no es un permiso. Los medios de solo titulares y aquellos cuyo uso de IA se desconoce quedan fuera de lo que lee Claude o ChatGPT, y la pestaña Fuentes marca cada uno.`,
      keys: (n: string, ks: string[]) => `${n} necesita ${list(ks, "y")}. Sin eso, el estudio omite ${n} y lo indica en access_report.md.`,
      ask: (a: PlanAsk) => {
        const what = a.kind === "user" ? `la cuenta pública ${a.value || "CUENTA"}` : a.kind === "topic" ? `el tema "${a.value || "TEMA"}"` : `${a.value || "#HASHTAG"}`;
        const parts = [`Usa titus-scraper para estudiar ${what}`];
        if (a.aliases.length) parts.push(`, incluidos ${a.aliases.join(", ")}`);
        parts.push(` en ${a.sources.join(", ") || "las fuentes por defecto"}`);
        if (a.countries.length) parts.push(` y en los medios de noticias de ${a.countries.join(", ")}`);
        if (a.sites.length) parts.push(`${a.countries.length ? " además de" : " y en los sitios de noticias"} ${a.sites.join(", ")}`);
        parts.push(` del ${a.since} al ${a.until}.`);
        if (a.counter.length) parts.push(` Mantén ${a.counter.join(", ")} como ${a.counter.length > 1 ? "contrahashtags" : "contrahashtag"} e informa de ${a.counter.length > 1 ? "ellos" : "él"} aparte.`);
        if (a.exclude.length) parts.push(` Quita las publicaciones que mencionen ${a.exclude.map((x) => `"${x}"`).join(" o ")}, que son coincidencias falsas.`);
        if (a.maxPosts) parts.push(` Necesito unas ${a.maxPosts} publicaciones en total.`);
        if (a.stance) parts.push(` Mide la postura hacia ${a.stance}.`);
        const eth: Record<string, string> = { exempt: "está exento", approved: "está aprobado", "not-human-subjects": "es una investigación sin participantes humanos" };
        parts.push(a.ethics === "pending" ? " La revisión ética sigue pendiente." : ` El estudio ${eth[a.ethics] ?? a.ethics}${a.ethicsRef ? ` (${a.ethicsRef})` : ""}.`);
        parts.push(` Dame el informe en ${list((a.formats.length ? a.formats : ["pdf"]).map((f) => f.toUpperCase()), "y")}${a.full ? ", con el informe de análisis completo" : ""}.`);
        return parts.join("");
      },
    },
    fr: {
      names: { bluesky: "Bluesky", mastodon: "Mastodon", youtube: "YouTube", reddit: "Reddit", gdelt: "GDELT", nytimes: "l'API du New York Times", guardian: "l'API du Guardian", news: "médias d'actualité du monde", blogs: "blogs" } as Record<string, string>,
      restricted: {
        reddit: "Reddit : l'usage pour la recherche demande une approbation via Reddit for Researchers. Réglez basis sur platform et mettez sa référence dans approval_ref. Ses éléments restent hors des modèles et de ce que lit Claude ou ChatGPT. Reddit commence à retirer l'accès à sa Data API le 12 janvier 2027.",
        youtube: "YouTube : réglez basis sur ethics ou platform et indiquez dans approval_ref le nom de la personne qui a approuvé cet usage. L'outil supprime les éléments YouTube 30 jours après la collecte, et les modèles de tonalité, de position et de thèmes les écartent sauf si YouTube approuve lui-même la ligne youtube-metrics.",
        guardian: "L'API du Guardian : seulement avec une licence écrite du Guardian qui autorise cette étude. Réglez basis sur licence et nommez la licence dans approval_ref. Ses éléments restent hors des modèles et de ce que lit Claude ou ChatGPT. Les éléments du Guardian sont supprimés 24 heures après la collecte.",
        nytimes: "L'API du New York Times : réglez basis sur ethics ou licence et indiquez dans approval_ref le nom de la personne qui a approuvé cet usage. Ses conditions interdisent d'utiliser le contenu pour entraîner une IA, donc les éléments du NYT restent hors de ce que lit Claude ou ChatGPT.",
      } as Record<string, string>,
      reviewer: "Votre nom",
      typeUser: "Tapez le compte à étudier, par exemple user@mastodon.social.",
      typeKind: (k: string) => `Tapez le ${k} à étudier.`,
      kinds: { hashtag: "hashtag", topic: "sujet" } as Record<string, string>,
      pickSource: "Choisissez au moins une source.",
      newsNeeds: "L'actualité du monde demande au moins un pays ou un site.",
      dates: "La date de début est postérieure à la date de fin.",
      why: "L'étude d'un seul compte demande une raison pour laquelle c'est une personnalité publique, une organisation ou un média.",
      pending: "collect s'arrête tant que l'examen éthique n'est pas enregistré comme approved, exempt ou not-human-subjects, avec une référence. Relancez init avec --ethics quand la décision arrive.",
      addRef: "Ajoutez la référence éthique : le comité, le numéro et la date, ou qui a décidé et quand. N'en inventez jamais une.",
      presets: (ns: string[]) => `init écrit des approbations toutes prêtes pour ${ns.join(", ")}, avec basis=operator et les conditions qui vont avec. Chaque approbation expire 365 jours après sa date_checked.`,
      mastodon: "Mastodon : chaque serveur a sa propre ligne, et --approve mastodon approuve les quatre serveurs par défaut. Les publications comptent dans les figures mais restent hors de ce que lit Claude ou ChatGPT, sauf si vous lancez digest --include-mastodon.",
      manual: (n: string) => `${n} : lisez ses conditions et approuvez sa ligne à la main, avec basis=operator pour votre propre lecture.`,
      news: (cs: string[]) => `Actualité du monde : init liste comme lignes la source d'actualité et chaque média${cs.length ? ` pour ${cs.join(", ")}` : ""}. Approuvez la ligne de l'actualité et les médias dont vous avez lu les conditions. robots.txt ne vaut pas permission. Les médias en titres seulement et ceux dont les règles sur l'IA sont inconnues restent hors de ce que lit Claude ou ChatGPT, et l'onglet Sources les signale.`,
      keys: (n: string, ks: string[]) => `${n} demande ${list(ks, "et")}. Sans cela, l'étude ignore ${n} et l'indique dans access_report.md.`,
      ask: (a: PlanAsk) => {
        const what = a.kind === "user" ? `le compte public ${a.value || "COMPTE"}` : a.kind === "topic" ? `le sujet "${a.value || "SUJET"}"` : `${a.value || "#HASHTAG"}`;
        const parts = [`Utilise titus-scraper pour étudier ${what}`];
        if (a.aliases.length) parts.push(`, y compris ${a.aliases.join(", ")}`);
        parts.push(` sur ${a.sources.join(", ") || "les sources par défaut"}`);
        if (a.countries.length) parts.push(` et dans les médias d'actualité de ces pays : ${a.countries.join(", ")}`);
        if (a.sites.length) parts.push(`${a.countries.length ? ", plus" : " et sur les sites d'actualité"} ${a.sites.join(", ")}`);
        parts.push(` du ${a.since} au ${a.until}.`);
        if (a.counter.length) parts.push(` Garde ${a.counter.join(", ")} comme ${a.counter.length > 1 ? "contre-hashtags" : "contre-hashtag"} et présente-${a.counter.length > 1 ? "les" : "le"} à part.`);
        if (a.exclude.length) parts.push(` Retire les publications qui mentionnent ${a.exclude.map((x) => `"${x}"`).join(" ou ")}, qui sont de fausses correspondances.`);
        if (a.maxPosts) parts.push(` J'ai besoin d'environ ${a.maxPosts} publications au total.`);
        if (a.stance) parts.push(` Mesure la position envers ${a.stance}.`);
        const eth: Record<string, string> = { exempt: "exemptée", approved: "approuvée", "not-human-subjects": "une recherche sans sujets humains" };
        parts.push(a.ethics === "pending" ? " L'examen éthique est encore en attente." : ` L'étude est ${eth[a.ethics] ?? a.ethics}${a.ethicsRef ? ` (${a.ethicsRef})` : ""}.`);
        parts.push(` Donne-moi le rapport en ${list((a.formats.length ? a.formats : ["pdf"]).map((f) => f.toUpperCase()), "et")}${a.full ? ", avec le rapport d'analyse complet" : ""}.`);
        return parts.join("");
      },
    },
  }[lang];
  return T;
}
