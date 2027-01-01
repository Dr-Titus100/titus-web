// The chatbot's fixed answers, used with no AI when Claude can't answer: the $10 monthly limit is spent, the API
// key isn't set, or Anthropic's service fails. Each entry has an intent label, keywords in English, Spanish and
// French, and the answer in each language. A question gets the entry whose keywords it matches best, in any of
// the three languages, and the answer comes back in the language of the page.
//
// Keywords are matched as whole words after the question is lowercased and its accents are removed, so write
// them in lowercase without accents. A keyword of several words counts for more than a single word.
// "{p}" in an answer becomes the page language's address prefix ("/", "/es/" or "/fr/").
import { publicEmail, langPrefix } from "./site.js";

export const ENTRIES = [
  {
    intent: "about",
    keys: {
      en: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"],
      es: ["hola", "buenos dias", "buenas tardes", "buenas noches"],
      fr: ["bonjour", "salut", "bonsoir"],
    },
    a: {
      en: "Hi! I can answer questions about Titus, his experience, the tools and game he built, booking a call and how to reach him. What would you like to know?",
      es: "¡Hola! Puedo responder preguntas sobre Titus, su experiencia, las herramientas y el juego que creó, cómo reservar una llamada y cómo contactarlo. ¿Qué te gustaría saber?",
      fr: "Bonjour ! Je peux répondre à vos questions sur Titus, son parcours, les outils et le jeu qu'il a créés, la réservation d'un appel et la façon de le contacter. Que voulez-vous savoir ?",
    },
  },
  {
    intent: "about",
    keys: {
      en: ["who is titus", "who are you", "about titus", "tell me about", "background", "introduce", "who is he"],
      es: ["quien es titus", "quien eres", "sobre titus", "cuentame", "trayectoria", "quien es"],
      fr: ["qui est titus", "qui etes vous", "a propos de titus", "parcours", "presentez", "qui est il"],
    },
    a: {
      en: "Titus Nyarko Nde is a data scientist with a Ph.D. in Computing from Boise State University. He builds machine learning models, works out how far to trust their answers, and makes free tools for writing and research with AI. The About page has his story: {p}about/",
      es: "Titus Nyarko Nde es científico de datos y tiene un doctorado en Computación por la Universidad Estatal de Boise. Crea modelos de aprendizaje automático, estudia cuánto se puede confiar en sus respuestas y hace herramientas gratuitas para escribir e investigar con IA. Su historia está en la página Acerca de: {p}about/",
      fr: "Titus Nyarko Nde est data scientist et docteur en informatique de l'Université d'État de Boise. Il crée des modèles d'apprentissage automatique, mesure à quel point on peut se fier à leurs réponses et fait des outils gratuits pour écrire et faire de la recherche avec l'IA. Son parcours est sur la page À propos : {p}about/",
    },
  },
  {
    intent: "about",
    keys: {
      en: ["phd", "ph d", "education", "degree", "university", "studied", "study", "masters", "school", "dissertation"],
      es: ["doctorado", "educacion", "estudios", "universidad", "estudio", "maestria", "titulo", "tesis"],
      fr: ["doctorat", "formation", "etudes", "universite", "diplome", "master", "these"],
    },
    a: {
      en: "Titus has a Ph.D. in Computing from Boise State University (2026), a master's in mathematical sciences from the African Institute for Mathematical Sciences in Rwanda, and a first-class degree in Actuarial Science from the University for Development Studies in Ghana. Details are on {p}about/ and {p}experience/",
      es: "Titus tiene un doctorado en Computación por la Universidad Estatal de Boise (2026), una maestría en ciencias matemáticas del African Institute for Mathematical Sciences en Ruanda y una licenciatura con honores en Ciencias Actuariales de la University for Development Studies en Ghana. Los detalles están en {p}about/ y {p}experience/",
      fr: "Titus est docteur en informatique de l'Université d'État de Boise (2026). Il a un master en sciences mathématiques de l'African Institute for Mathematical Sciences au Rwanda et une licence en actuariat avec mention de la University for Development Studies au Ghana. Les détails sont sur {p}about/ et {p}experience/",
    },
  },
  {
    intent: "about",
    keys: {
      en: ["what does he do", "what do you do", "work on", "research", "interests", "specialty", "field"],
      es: ["a que se dedica", "que hace", "investigacion", "intereses", "especialidad", "trabaja en"],
      fr: ["que fait il", "que faites vous", "recherche", "interets", "specialite", "travaille sur"],
    },
    a: {
      en: "Titus works on uncertainty in machine learning (how much to trust a prediction), AI writing and evaluation, and teaching computing. He has applied Bayesian methods to galaxy cluster masses, vegetation height and snow albedo, and he trains and evaluates large language models. See {p}about/",
      es: "Titus trabaja en la incertidumbre del aprendizaje automático (cuánto confiar en una predicción), la escritura y evaluación con IA y la enseñanza de la computación. Ha aplicado métodos bayesianos a masas de cúmulos de galaxias, altura de vegetación y albedo de la nieve, y entrena y evalúa modelos de lenguaje. Mira {p}about/",
      fr: "Titus travaille sur l'incertitude en apprentissage automatique (à quel point se fier à une prédiction), l'écriture et l'évaluation de l'IA, et l'enseignement de l'informatique. Il a appliqué des méthodes bayésiennes aux masses d'amas de galaxies, à la hauteur de la végétation et à l'albédo de la neige, et il entraîne et évalue des modèles de langage. Voir {p}about/",
    },
  },
  {
    intent: "experience",
    keys: {
      en: ["experience", "jobs", "job history", "worked", "roles", "career", "work history", "employment"],
      es: ["experiencia", "trabajos", "empleos", "carrera", "historial laboral", "ha trabajado"],
      fr: ["experience", "emplois", "carriere", "postes", "a travaille", "parcours professionnel"],
    },
    a: {
      en: "Titus has trained and evaluated AI models for Mercor and Outlier AI since 2026, did research at Lawrence Berkeley National Laboratory and in Research Computing at Boise State, and built credit and churn models in banking, including at KCB Bank Rwanda. The full list is on {p}experience/",
      es: "Desde 2026 Titus entrena y evalúa modelos de IA para Mercor y Outlier AI. Investigó en el Lawrence Berkeley National Laboratory y en Research Computing de Boise State, y creó modelos de crédito y de abandono en banca, entre ellos en KCB Bank Rwanda. La lista completa está en {p}experience/",
      fr: "Depuis 2026, Titus entraîne et évalue des modèles d'IA pour Mercor et Outlier AI. Il a fait de la recherche au Lawrence Berkeley National Laboratory et en Research Computing à Boise State, et il a construit des modèles de crédit et d'attrition dans la banque, notamment chez KCB Bank Rwanda. La liste complète est sur {p}experience/",
    },
  },
  {
    intent: "experience",
    keys: {
      en: ["paper", "papers", "publications", "published", "citations", "google scholar", "articles"],
      es: ["articulo", "articulos", "publicaciones", "publicado", "citas", "google scholar"],
      fr: ["article", "articles", "publications", "publie", "citations", "google scholar"],
    },
    a: {
      en: "Titus's micro-credit scoring paper in the journal Risks has more than 100 citations. His papers and talks are listed on {p}experience/, and his Google Scholar profile is linked there too.",
      es: "El artículo de Titus sobre puntuación de microcréditos en la revista Risks tiene más de 100 citas. Sus artículos y charlas están en {p}experience/, junto con el enlace a su perfil de Google Scholar.",
      fr: "L'article de Titus sur la notation du microcrédit dans la revue Risks compte plus de 100 citations. Ses articles et exposés sont listés sur {p}experience/, avec un lien vers son profil Google Scholar.",
    },
  },
  {
    intent: "experience",
    keys: {
      en: ["skills", "python", "programming", "languages", "machine learning", "pytorch", "tech stack"],
      es: ["habilidades", "python", "programacion", "aprendizaje automatico", "lenguajes"],
      fr: ["competences", "python", "programmation", "apprentissage automatique", "langages"],
    },
    a: {
      en: "Titus works mainly in Python and R, with machine learning tools such as PyTorch, Bayesian methods and MCMC, geospatial data, and supercomputers. He also writes rubrics and Python verifiers for evaluating AI models. His roles and skills are on {p}experience/",
      es: "Titus trabaja sobre todo con Python y R, con herramientas de aprendizaje automático como PyTorch, métodos bayesianos y MCMC, datos geoespaciales y supercomputadoras. También escribe rúbricas y verificadores en Python para evaluar modelos de IA. Sus puestos y habilidades están en {p}experience/",
      fr: "Titus travaille surtout en Python et en R, avec des outils d'apprentissage automatique comme PyTorch, les méthodes bayésiennes et MCMC, les données géospatiales et les supercalculateurs. Il écrit aussi des grilles d'évaluation et des vérificateurs Python pour évaluer les modèles d'IA. Ses postes et compétences sont sur {p}experience/",
    },
  },
  {
    intent: "experience",
    keys: {
      en: ["resume", "cv", "curriculum vitae", "download resume"],
      es: ["curriculum", "cv", "hoja de vida"],
      fr: ["cv", "curriculum vitae"],
    },
    a: {
      en: "The site doesn't offer a résumé file. The Experience page lists Titus's roles, education, papers and talks: {p}experience/. For anything else, write to him through the contact form at {p}about/#contact",
      es: "El sitio no ofrece un archivo de currículum. La página de Experiencia muestra los puestos, estudios, artículos y charlas de Titus: {p}experience/. Para cualquier otra cosa, escríbele con el formulario de contacto en {p}about/#contact",
      fr: "Le site ne propose pas de fichier CV. La page Expérience liste les postes, la formation, les articles et les exposés de Titus : {p}experience/. Pour toute autre demande, écrivez-lui avec le formulaire de contact sur {p}about/#contact",
    },
  },
  {
    intent: "humanizer",
    keys: {
      en: ["humanizer", "titus humanizer", "ai writing", "sounds like ai", "rewrite text", "checker", "ai detector"],
      es: ["humanizer", "titus humanizer", "escritura con ia", "suena a ia", "reescribir"],
      fr: ["humanizer", "titus humanizer", "ecriture ia", "sonne comme une ia", "reecrire"],
    },
    a: {
      en: "titus-humanizer is a free skill for Claude and ChatGPT that rewrites text so it reads like a careful person wrote it, keeps every fact, and scores AI-writing patterns from 0 to 1. You can try the Checker in your browser at {p}tools/titus-humanizer/",
      es: "titus-humanizer es una habilidad gratuita para Claude y ChatGPT que reescribe textos para que parezcan escritos por una persona cuidadosa, conserva cada dato y puntúa los patrones de escritura de IA de 0 a 1. Puedes probar el Checker en tu navegador en {p}tools/titus-humanizer/",
      fr: "titus-humanizer est une compétence gratuite pour Claude et ChatGPT qui réécrit un texte pour qu'il semble écrit par une personne attentive, garde chaque fait et note les tournures typiques de l'IA de 0 à 1. Vous pouvez essayer le Checker dans votre navigateur sur {p}tools/titus-humanizer/",
    },
  },
  {
    intent: "humanizer",
    keys: {
      en: ["install", "installation", "set up", "how to use", "download skill", "claude code", "chatgpt"],
      es: ["instalar", "instalacion", "configurar", "como usar", "descargar"],
      fr: ["installer", "installation", "configurer", "comment utiliser", "telecharger"],
    },
    a: {
      en: "Each tool's page has install steps for claude.ai, the Claude desktop app, ChatGPT, Claude Code and Codex. Start at {p}tools/titus-humanizer/install/ for titus-humanizer or {p}tools/titus-scraper/install/ for titus-scraper.",
      es: "La página de cada herramienta tiene los pasos para instalarla en claude.ai, la app de escritorio de Claude, ChatGPT, Claude Code y Codex. Empieza en {p}tools/titus-humanizer/install/ para titus-humanizer o en {p}tools/titus-scraper/install/ para titus-scraper.",
      fr: "La page de chaque outil donne les étapes d'installation pour claude.ai, l'application Claude pour ordinateur, ChatGPT, Claude Code et Codex. Commencez par {p}tools/titus-humanizer/install/ pour titus-humanizer ou {p}tools/titus-scraper/install/ pour titus-scraper.",
    },
  },
  {
    intent: "scraper",
    keys: {
      en: ["scraper", "titus scraper", "hashtag", "social media", "bluesky", "mastodon", "news report"],
      es: ["scraper", "titus scraper", "hashtag", "redes sociales", "bluesky", "mastodon"],
      fr: ["scraper", "titus scraper", "hashtag", "reseaux sociaux", "bluesky", "mastodon"],
    },
    a: {
      en: "titus-scraper is a free skill that studies a hashtag, a topic or a public account across public social posts and news, then writes a news-style report with seven key figures. You can try it in your browser at {p}tools/titus-scraper/",
      es: "titus-scraper es una habilidad gratuita que estudia un hashtag, un tema o una cuenta pública en publicaciones sociales y noticias públicas, y escribe un informe de estilo periodístico con siete cifras clave. Puedes probarla en tu navegador en {p}tools/titus-scraper/",
      fr: "titus-scraper est une compétence gratuite qui étudie un hashtag, un sujet ou un compte public à travers des publications sociales et des articles publics, puis rédige un rapport de style journalistique avec sept chiffres clés. Vous pouvez l'essayer dans votre navigateur sur {p}tools/titus-scraper/",
    },
  },
  {
    intent: "sankofa",
    keys: {
      en: ["sankofa", "snake", "game", "play", "kente", "cowrie"],
      es: ["sankofa", "serpiente", "juego", "jugar", "kente"],
      fr: ["sankofa", "serpent", "jeu", "jouer", "kente"],
    },
    a: {
      en: "Sankofa Snake is a free snake game in kente colors. You steer a snake of woven kente blocks to collect cowrie shells, and each level adds a new world and one new rule. Play it at {p}tools/sankofa-snake/",
      es: "Sankofa Snake es un juego gratuito de la serpiente con colores kente. Diriges una serpiente de bloques de kente para recoger conchas de cauri, y cada nivel añade un mundo nuevo y una regla nueva. Juega en {p}tools/sankofa-snake/",
      fr: "Sankofa Snake est un jeu du serpent gratuit aux couleurs du kente. Vous dirigez un serpent de blocs de kente tissé pour ramasser des cauris, et chaque niveau ajoute un nouveau monde et une nouvelle règle. Jouez sur {p}tools/sankofa-snake/",
    },
  },
  {
    intent: "job_script_helper",
    keys: {
      en: ["job script helper", "job script", "slurm", "sbatch", "pbs", "lsf", "hpc", "batch job", "supercomputer"],
      es: ["job script helper", "script de trabajo", "slurm", "sbatch", "pbs", "lsf", "hpc", "supercomputadora"],
      fr: ["job script helper", "script de tache", "slurm", "sbatch", "pbs", "lsf", "hpc", "supercalculateur"],
    },
    a: {
      en: "Job Script Helper is a free web app that writes Slurm, PBS and LSF job scripts for 14 clusters, explains a script line by line and warns about the mistakes that stop a job from starting. It runs in your browser. Write a script at {p}tools/job-script-helper/write/ or paste one at {p}tools/job-script-helper/explain/",
      es: "Job Script Helper es una aplicación web gratuita que escribe scripts de trabajos de Slurm, PBS y LSF para 14 clústeres, explica un script línea por línea y avisa de los errores que impiden que un trabajo empiece. Funciona en tu navegador. Escribe un script en {p}tools/job-script-helper/write/ o pega uno en {p}tools/job-script-helper/explain/",
      fr: "Job Script Helper est une application web gratuite qui écrit des scripts de tâches Slurm, PBS et LSF pour 14 clusters, explique un script ligne par ligne et signale les erreurs qui empêchent une tâche de démarrer. Elle fonctionne dans votre navigateur. Écrivez un script sur {p}tools/job-script-helper/write/ ou collez-en un sur {p}tools/job-script-helper/explain/",
    },
  },
  {
    intent: "about",
    keys: {
      en: ["tools", "projects", "what did he build", "open source", "github"],
      es: ["herramientas", "proyectos", "que ha creado", "codigo abierto", "github"],
      fr: ["outils", "projets", "qu a t il cree", "open source", "github"],
    },
    a: {
      en: "Titus built four free, open-source projects: titus-humanizer for clearer writing, titus-scraper for studying public social posts and news, Job Script Helper for cluster job scripts and the Sankofa Snake game. They're all on {p}tools/",
      es: "Titus creó cuatro proyectos gratuitos y de código abierto: titus-humanizer para escribir con más claridad, titus-scraper para estudiar publicaciones y noticias públicas, Job Script Helper para scripts de trabajos en clústeres y el juego Sankofa Snake. Están todos en {p}tools/",
      fr: "Titus a créé quatre projets gratuits et open source : titus-humanizer pour écrire plus clairement, titus-scraper pour étudier les publications sociales et les articles publics, Job Script Helper pour les scripts de tâches sur cluster et le jeu Sankofa Snake. Ils sont tous sur {p}tools/",
    },
  },
  {
    intent: "booking",
    keys: {
      en: ["book", "booking", "schedule", "meeting", "call", "appointment", "talk with", "speak with", "meet"],
      es: ["reservar", "reserva", "agendar", "reunion", "llamada", "cita", "hablar con"],
      fr: ["reserver", "reservation", "rendez vous", "reunion", "appel", "parler avec", "planifier"],
    },
    a: {
      en: "You can book a call of 15 minutes to an hour at {p}book/. Pick a length, a day and an open time, and choose Google Meet, Zoom or Microsoft Teams. Titus approves each request himself, then Google Calendar emails you the invitation.",
      es: "Puedes reservar una llamada de 15 minutos a una hora en {p}book/. Elige la duración, el día y una hora libre, y escoge Google Meet, Zoom o Microsoft Teams. Titus aprueba cada solicitud personalmente y luego Google Calendar te envía la invitación por correo.",
      fr: "Vous pouvez réserver un appel de 15 minutes à une heure sur {p}book/. Choisissez la durée, le jour et un créneau libre, puis Google Meet, Zoom ou Microsoft Teams. Titus approuve chaque demande lui-même, puis Google Agenda vous envoie l'invitation par e-mail.",
    },
  },
  {
    intent: "booking",
    keys: {
      en: ["available", "availability", "hours", "what times", "time zone", "when can", "free time", "how long"],
      es: ["disponible", "disponibilidad", "horario", "horas", "zona horaria", "cuando puede", "cuanto dura"],
      fr: ["disponible", "disponibilite", "horaires", "heures", "fuseau horaire", "quand peut", "combien de temps"],
    },
    a: {
      en: "Titus takes calls Monday to Saturday, 8 am to 5 pm Boise time (Mountain Time), from two days ahead to a month ahead. Calls last 15, 30 or 45 minutes or an hour. The open times are on {p}book/",
      es: "Titus atiende llamadas de lunes a sábado, de 8 a 17 h, hora de Boise (hora de la montaña), con al menos dos días y como mucho un mes de antelación. Las llamadas duran 15, 30 o 45 minutos o una hora. Las horas libres están en {p}book/",
      fr: "Titus prend des appels du lundi au samedi, de 8 h à 17 h, heure de Boise (heure des Rocheuses), de deux jours à un mois à l'avance. Les appels durent 15, 30 ou 45 minutes ou une heure. Les créneaux libres sont sur {p}book/",
    },
  },
  {
    intent: "booking",
    keys: {
      en: ["cancel", "reschedule", "change my meeting", "move my meeting", "declined"],
      es: ["cancelar", "reprogramar", "cambiar mi reunion", "rechazada"],
      fr: ["annuler", "reporter", "changer mon rendez vous", "refusee", "decaler"],
    },
    a: {
      en: "To cancel, open the cancel link in your calendar invitation. To move a meeting, cancel it and book a new time at {p}book/, and Titus will approve the new request. If he declines a request, he emails you the reason.",
      es: "Para cancelar, abre el enlace de cancelación de tu invitación. Para cambiar la hora, cancela la reunión y reserva otra en {p}book/, y Titus aprobará la nueva solicitud. Si rechaza una solicitud, te envía el motivo por correo.",
      fr: "Pour annuler, ouvrez le lien d'annulation de votre invitation. Pour changer l'heure, annulez le rendez-vous et réservez un autre créneau sur {p}book/, et Titus approuvera la nouvelle demande. S'il refuse une demande, il vous envoie la raison par e-mail.",
    },
  },
  {
    intent: "booking",
    keys: {
      en: ["zoom", "teams", "google meet", "microsoft teams", "platform", "video call"],
      es: ["zoom", "teams", "google meet", "plataforma", "videollamada"],
      fr: ["zoom", "teams", "google meet", "plateforme", "visioconference"],
    },
    a: {
      en: "When you book at {p}book/, you choose Google Meet, Zoom or Microsoft Teams. The meeting link comes in the calendar invitation once Titus approves the request.",
      es: "Al reservar en {p}book/ eliges Google Meet, Zoom o Microsoft Teams. El enlace de la reunión llega en la invitación del calendario cuando Titus aprueba la solicitud.",
      fr: "En réservant sur {p}book/, vous choisissez Google Meet, Zoom ou Microsoft Teams. Le lien de la réunion arrive dans l'invitation une fois que Titus a approuvé la demande.",
    },
  },
  {
    intent: "hiring",
    keys: {
      en: ["hire", "hiring", "job offer", "open to work", "looking for a job", "available for work", "position", "role", "recruiter", "freelance", "contract work"],
      es: ["contratar", "oferta de trabajo", "busca trabajo", "disponible para trabajar", "puesto", "reclutador", "freelance"],
      fr: ["embaucher", "recruter", "offre d emploi", "cherche un emploi", "disponible pour travailler", "poste", "recruteur", "freelance"],
    },
    a: {
      en: "Titus is open to data science roles. To talk about a role, write to him through the contact form at {p}about/#contact or book a call at {p}book/",
      es: "Titus está abierto a puestos de ciencia de datos. Para hablar de un puesto, escríbele con el formulario de contacto en {p}about/#contact o reserva una llamada en {p}book/",
      fr: "Titus est ouvert aux postes en science des données. Pour parler d'un poste, écrivez-lui avec le formulaire de contact sur {p}about/#contact ou réservez un appel sur {p}book/",
    },
  },
  {
    intent: "collaboration",
    keys: {
      en: ["collaborate", "collaboration", "work together", "partner", "joint project", "research project", "talk at", "give a talk", "speaker", "teaching", "hpc training"],
      es: ["colaborar", "colaboracion", "trabajar juntos", "proyecto conjunto", "charla", "ponente", "ensenanza"],
      fr: ["collaborer", "collaboration", "travailler ensemble", "projet commun", "conference", "intervenant", "enseignement"],
    },
    a: {
      en: "Titus is glad to hear about research collaborations, talks and teaching. He co-founded the Center for Computational Research and Education, which runs a yearly HPC training program for students and researchers in Africa. Write to him at {p}about/#contact or book a call at {p}book/",
      es: "A Titus le interesa saber de colaboraciones de investigación, charlas y enseñanza. Cofundó el Center for Computational Research and Education, que organiza cada año un programa de formación en HPC para estudiantes e investigadores de África. Escríbele en {p}about/#contact o reserva una llamada en {p}book/",
      fr: "Titus est heureux d'entendre parler de collaborations de recherche, de conférences et d'enseignement. Il a cofondé le Center for Computational Research and Education, qui organise chaque année une formation au calcul haute performance pour les étudiants et chercheurs en Afrique. Écrivez-lui sur {p}about/#contact ou réservez un appel sur {p}book/",
    },
  },
  {
    intent: "bug",
    keys: {
      en: ["bug", "broken", "is broken", "not working", "isn t working", "doesn t work", "won t load", "error", "problem with the site", "crash", "issue"],
      es: ["error", "fallo", "no funciona", "roto", "problema con el sitio"],
      fr: ["bug", "erreur", "ne marche pas", "ne fonctionne pas", "casse", "probleme avec le site"],
    },
    a: {
      en: "Sorry about that. Please tell Titus what happened, on which page, and in which browser, through the contact form at {p}about/#contact. You can also send him a message from this chat.",
      es: "Lo siento. Cuéntale a Titus qué pasó, en qué página y con qué navegador, con el formulario de contacto en {p}about/#contact. También puedes enviarle un mensaje desde este chat.",
      fr: "Désolé. Dites à Titus ce qui s'est passé, sur quelle page et avec quel navigateur, avec le formulaire de contact sur {p}about/#contact. Vous pouvez aussi lui envoyer un message depuis ce chat.",
    },
  },
  {
    intent: "contact",
    keys: {
      en: ["contact", "email", "reach", "get in touch", "message him", "write to", "address"],
      es: ["contacto", "contactar", "correo", "email", "escribir a", "comunicarme"],
      fr: ["contact", "contacter", "courriel", "e mail", "email", "ecrire a", "joindre"],
    },
    a: {
      en: `You can write to Titus through the contact form at {p}about/#contact or email him at ${publicEmail}. You can also book a call at {p}book/`,
      es: `Puedes escribir a Titus con el formulario de contacto en {p}about/#contact o por correo a ${publicEmail}. También puedes reservar una llamada en {p}book/`,
      fr: `Vous pouvez écrire à Titus avec le formulaire de contact sur {p}about/#contact ou par e-mail à ${publicEmail}. Vous pouvez aussi réserver un appel sur {p}book/`,
    },
  },
  {
    intent: "contact",
    keys: {
      en: ["linkedin", "social", "instagram", "tiktok", "facebook", "orcid", "online"],
      es: ["linkedin", "redes", "instagram", "tiktok", "facebook", "orcid"],
      fr: ["linkedin", "reseaux", "instagram", "tiktok", "facebook", "orcid"],
    },
    a: {
      en: "Titus's LinkedIn, GitHub, Google Scholar and ORCID profiles are linked at the bottom of {p}about/",
      es: "Los perfiles de LinkedIn, GitHub, Google Scholar y ORCID de Titus están enlazados al final de {p}about/",
      fr: "Les profils LinkedIn, GitHub, Google Scholar et ORCID de Titus sont en lien en bas de {p}about/",
    },
  },
  {
    intent: "about",
    keys: {
      en: ["blog", "posts", "articles he wrote", "writing", "newsletter", "rss"],
      es: ["blog", "entradas", "publicaciones del blog", "rss"],
      fr: ["blog", "billets", "articles du blog", "rss"],
    },
    a: {
      en: "Titus writes about AI, his research and his projects on the blog at {p}blog/",
      es: "Titus escribe sobre IA, su investigación y sus proyectos en el blog: {p}blog/",
      fr: "Titus écrit sur l'IA, ses recherches et ses projets sur le blog : {p}blog/",
    },
  },
  {
    intent: "about",
    keys: {
      en: ["privacy", "my data", "cookies", "terms", "what do you store", "do you save"],
      es: ["privacidad", "mis datos", "cookies", "terminos", "que guardan"],
      fr: ["confidentialite", "mes donnees", "cookies", "conditions", "que conservez vous"],
    },
    a: {
      en: "The Privacy page explains what the site keeps and why: {p}privacy/. The Terms are at {p}terms/",
      es: "La página de Privacidad explica qué guarda el sitio y por qué: {p}privacy/. Los Términos están en {p}terms/",
      fr: "La page Confidentialité explique ce que le site conserve et pourquoi : {p}privacy/. Les conditions sont sur {p}terms/",
    },
  },
];

// Fixed replies that aren't answers to a question.
export const REPLIES = {
  unknown: {
    en: "I don't have an answer to that. You can ask Titus directly through the contact form at {p}about/#contact, or send him a message from this chat.",
    es: "No tengo una respuesta para eso. Puedes preguntarle a Titus directamente con el formulario de contacto en {p}about/#contact o enviarle un mensaje desde este chat.",
    fr: "Je n'ai pas de réponse à cela. Vous pouvez poser la question à Titus avec le formulaire de contact sur {p}about/#contact, ou lui envoyer un message depuis ce chat.",
  },
  declined: {
    en: "I can't help with that topic. If your question is about working with Titus, you can write to him through the contact form at {p}about/#contact.",
    es: "No puedo ayudar con ese tema. Si tu pregunta es sobre trabajar con Titus, puedes escribirle con el formulario de contacto en {p}about/#contact.",
    fr: "Je ne peux pas aider sur ce sujet. Si votre question porte sur une collaboration avec Titus, vous pouvez lui écrire avec le formulaire de contact sur {p}about/#contact.",
  },
  limit: {
    en: "You've asked 25 questions in the last hour, which is the limit. Please try again later, or write to Titus through the contact form at {p}about/#contact.",
    es: "Has hecho 25 preguntas en la última hora, que es el límite. Inténtalo más tarde o escribe a Titus con el formulario de contacto en {p}about/#contact.",
    fr: "Vous avez posé 25 questions dans la dernière heure, ce qui est la limite. Réessayez plus tard ou écrivez à Titus avec le formulaire de contact sur {p}about/#contact.",
  },
};

export const fill = (text, lang) => text.replaceAll("{p}", langPrefix(lang));

// Lowercases, removes accents and keeps letters and digits, so "¿Cuál es su experiencia?" becomes
// "cual es su experiencia".
export function normalize(text) {
  return ` ${String(text).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
}

// Returns { answer, intent, answered } for a question, in the page's language.
export function backupAnswer(question, lang = "en") {
  const q = normalize(question);
  let best = null;
  let bestScore = 0;
  for (const entry of ENTRIES) {
    let score = 0;
    for (const words of Object.values(entry.keys)) {
      for (const key of words) {
        if (q.includes(` ${key} `)) score += key.split(" ").length;
      }
    }
    if (score > bestScore) { best = entry; bestScore = score; }
  }
  if (!best) return { answer: fill(REPLIES.unknown[lang] || REPLIES.unknown.en, lang), intent: "off_topic", answered: false };
  return { answer: fill(best.a[lang] || best.a.en, lang), intent: best.intent, answered: true };
}
