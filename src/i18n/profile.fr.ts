// The Experience page in French. Each role lines up with the same role in src/data/profile.ts,
// which keeps the links and tags.
export const roles = [
  {
    title: "Créateur de titus-humanizer et d'autres skills d'IA",
    org: "Projet indépendant",
    place: "À distance",
    dates: "2026 – aujourd'hui",
    points: [
      "J'ai écrit titus-humanizer, une skill de correction pour Claude et ChatGPT qui réécrit les textes avec des mots simples et garde chaque fait, chiffre et nom. Elle fonctionne dans claude.ai, l'application de bureau Claude, ChatGPT, Claude Code et Codex.",
      "J'ai tiré de mon expérience d'entraîneur d'IA, du guide de Wikipédia sur les signes d'écriture par IA et de l'étude StoryScope sur la fiction écrite par IA six règles strictes, cinq types de formulations faibles et une série de vérifications à l'échelle du récit.",
      "J'ai écrit un script Python sans dépendance qui retire les caractères cachés, comme les espaces de largeur nulle, et qui note de 0 à 1 les tics d'écriture des IA avant et après chaque réécriture.",
      "J'ai créé ce site pour que les personnes sans Claude ni ChatGPT puissent utiliser la skill. Le Checker exécute le même script Python dans le navigateur grâce à Pyodide, et la page Rewrite fonctionne avec la clé Gemini, Claude ou OpenAI de chaque visiteur.",
    ],
  },
  {
    title: "Entraîneur d'IA (prestataire indépendant)",
    org: "Mercor",
    place: "À distance",
    dates: "juil. 2026 – aujourd'hui",
    points: [
      "J'ai atteint le niveau Gold dans le bilan 2026 de Mercor. Je fais partie des 8 % d'experts rémunérés les mieux classés selon les gains de 2026, des 9 % meilleurs experts en analyse de données et des 10 % meilleurs experts des États-Unis.",
      "J'ai évalué des textes écrits par des modèles avec des grilles détaillées de qualité rédactionnelle sur plus de 250 tâches d'évaluation de LLM et plus de 100 heures de travail, et je me suis classé parmi les meilleurs de Mercor après 53 tâches en 30 jours.",
      "J'ai classé et corrigé des réponses de modèles selon le respect des consignes, la qualité du raisonnement et l'exactitude des faits, et j'ai rédigé des retours structurés sur les erreurs repérées, pour des données d'ajustement supervisé et de retour humain.",
      "J'ai obtenu une place dans un projet suivant sur la qualité rédactionnelle grâce à mon écriture et à la précision avec laquelle je repérais les problèmes des textes générés par IA.",
    ],
  },
  {
    title: "Entraîneur d'IA (prestataire indépendant)",
    org: "Outlier AI",
    place: "À distance",
    dates: "mars 2026 – aujourd'hui",
    points: [
      "J'ai obtenu le statut Beacon (anciennement Oracle) avec une moyenne de 4,0 sur 5,0. Je classais des paires de réponses de LLM, rédigeais des justifications fondées sur des preuves et réécrivais la réponse retenue pour des données de retour humain et d'ajustement supervisé.",
      "J'ai écrit des tâches de référence pour des modèles de pointe, dont des tâches d'analyse de données dans un terminal Linux contrôlées par des vérificateurs Python déterministes et des questions de recherche en plusieurs étapes qui n'ont qu'une réponse vérifiable.",
      "J'ai corrigé des trajectoires d'agents LLM en échec pour en faire des exécutions de référence réussies, et j'ai écrit des grilles et des tests unitaires Python qui notent l'usage d'outils en plusieurs étapes par un agent.",
    ],
  },
  {
    title: "Chercheur associé, unité Sciences de la Terre et de l'environnement",
    org: "Lawrence Berkeley National Laboratory",
    place: "Berkeley, Californie",
    dates: "juil. 2025 – sept. 2025",
    points: [
      "J'ai fait passer la résolution des cartes d'albédo de surface du bassin supérieur du Colorado de 2 km (GOES-R) à 20 m (Sentinel-2) avec une chaîne de réduction d'échelle U-Net en deux étapes sous PyTorch. Les cartes atteignent une corrélation de 0,93 avec les mesures de terrain.",
      "J'ai combiné 21 mois de données de trois satellites (GOES-R, MODIS et Sentinel-2) avec des traitements géospatiaux en Python qui calculent l'albédo à 20 m à partir de la réflectance de surface de Sentinel-2.",
      "J'ai publié les cartes d'albédo calculées et réduites en échelle sous forme de jeu de données ouvert sur Zenodo, et j'ai soumis la méthode à IEEE JSTARS.",
    ],
  },
  {
    title: "Assistant diplômé, Research Computing",
    org: "Boise State University",
    place: "Boise, Idaho",
    dates: "août 2024 – déc. 2025",
    points: [
      "J'ai rédigé et mis à jour des tutoriels Python et Linux et des guides de bonnes pratiques pour le supercalculateur Borah, pour que les nouveaux chercheurs puissent s'en servir plus vite.",
      "J'ai aidé des étudiants et des enseignants à corriger leurs flux de calcul pendant les permanences HPC hebdomadaires.",
      "J'ai organisé des actions de présentation des services de Borah sur tout le campus, et j'ai été l'organisateur principal du hackathon Research Computing et SIAM d'avril 2025.",
    ],
  },
  {
    title: "Assistant d'enseignement, calcul scientifique et cosmologie",
    org: "Département de physique, Boise State University",
    place: "Boise, Idaho",
    dates: "automne 2023 – printemps 2024",
    points: [
      "J'ai animé des séances de travaux pratiques et des tutoriels Python pour les étudiants en calcul scientifique et en cosmologie.",
      "J'ai tenu des permanences hebdomadaires pour résoudre les problèmes que rencontraient les étudiants.",
      "J'ai corrigé des devoirs et des quiz.",
    ],
  },
  {
    title: "Doctorant chercheur, département d'informatique",
    org: "Boise State University",
    place: "Boise, Idaho",
    dates: "août 2021 – mai 2026",
    points: [
      "J'ai montré qu'un biais de sélection dans la façon dont les relevés identifient les amas de galaxies gonfle leurs estimations de masse par lentille gravitationnelle faible de 20 à 50 % (de 20 à 80 % aux échelles supérieures à 3 Mpc). J'ai ajusté des signaux de lentille empilés issus de deux simulations cosmologiques (MiniUchuu et Cardinal) par MCMC bayésien avec emcee. Publié en premier auteur dans Physical Review D (2026).",
      "J'ai quantifié l'incertitude des modèles dans les trois projets de ma thèse (calibration de la masse des amas de galaxies, albédo de surface et hauteur de la végétation en zone aride) par inférence bayésienne, MCMC et méthodes d'ensemble.",
      "J'ai combiné l'apprentissage automatique avec l'altimétrie laser satellitaire de GEDI et d'ICESat-2 pour estimer la hauteur de la végétation en zone aride et son incertitude, et j'ai présenté ce travail à l'AGU 2024.",
    ],
  },
  {
    title: "Analyste de données",
    org: "KCB Bank Rwanda PLC (aujourd'hui BPR Bank Rwanda PLC)",
    place: "Kigali, Rwanda",
    dates: "juil. 2020 – juin 2021",
    points: [
      "J'ai construit un modèle de propension à l'attrition pour les clients de microcrédit et de prêt mobile, qui calculait la probabilité de départ de chaque client avec un AUC de 0,986. J'ai comparé sept classifieurs (XGBoost, AdaBoost, forêt aléatoire, arbres extrêmement aléatoires, arbre de décision, k-NN et perceptron multicouche), et la banque a adopté le modèle en interne.",
      "J'ai construit un tableau de bord que le service client utilisait pour répondre aux clients qui appelaient pour savoir pourquoi la banque avait refusé leur demande de prêt. Les clients qui contestaient une note passaient à une équipe des opérations qui examinait chaque dossier.",
      "J'ai résorbé environ six mois de retard de rapprochements bancaires avec un outil de rapprochement automatique en R, qui a réduit le temps de traitement de 30 à 45 minutes par fichier à moins d'une minute.",
      "J'ai construit des tableaux de bord R Shiny pour le service client, les opérations et le risque de crédit, dont un tableau de bord des réseaux sociaux qui suivait l'engagement et l'opinion des clients.",
      "J'ai construit un outil de transcription en Python qui transforme des enregistrements audio en documents PDF ou Word. Les ressources humaines s'en servaient pour transcrire les enregistrements des procédures disciplinaires.",
      "J'ai construit un chatbot en Python avec du traitement automatique du langage (TAL) qui répond aux questions courantes du service client, et j'ai rédigé la documentation utilisateur de chaque outil déployé.",
    ],
  },
  {
    title: "Chercheur diplômé, modélisation du risque de crédit",
    org: "African Institute for Mathematical Sciences (AIMS), avec Innovative Microfinance Ltd., Ghana",
    place: "Kigali, Rwanda",
    dates: "août 2019 – févr. 2021",
    points: [
      "J'ai classé 4 404 emprunteurs de microcrédit en trois classes de risque avec 81 % de précision sur l'échantillon de test et un AUC micro-moyen de 0,96, en comparant sept modèles sur des dossiers de prêt de janvier 2012 à juillet 2018. L'équipe de notation de crédit du prêteur a adopté le modèle.",
      "J'ai corrigé un déséquilibre de 84 % en faveur de la classe majoritaire avec SMOTENC, réglé les hyperparamètres et classé les facteurs de défaut par importance de permutation. L'âge, le montant du prêt et le taux d'intérêt annualisé arrivaient en tête dans les trois meilleurs modèles.",
      "Avec un modèle à risques proportionnels de Cox, j'ai montré que les défauts augmentent après six mois de remboursement, et j'ai recommandé des microcrédits de six mois ou moins.",
    ],
  },
  {
    title: "Assistant d'enseignement",
    org: "Département de statistique, University for Development Studies",
    place: "Navrongo, Ghana",
    dates: "sept. 2018 – août 2019",
    points: [
      "J'ai animé des tutoriels d'économétrie, de probabilités et du langage de programmation R.",
      "J'ai aidé cinq étudiants dans leurs projets de licence.",
      "J'ai corrigé des devoirs et des quiz.",
      "J'ai participé à la gestion quotidienne du département.",
    ],
  },
  {
    title: "Stagiaire, service des demandes d'assurance maladie",
    org: "Tamale Central Hospital",
    place: "Tamale, Ghana",
    dates: "mai 2017 – août 2017",
    points: [
      "J'ai déposé des demandes de remboursement d'assurance maladie et tenu le registre quotidien des patients.",
      "J'ai attribué les services et les numéros de lit aux patients hospitalisés.",
      "J'ai saisi les diagnostics et les ordonnances des patients dans HAMS, le système de dossiers de l'hôpital, pour qu'ils puissent retirer leurs médicaments à la pharmacie.",
      "J'ai vérifié les dossiers d'assurance maladie des patients pour savoir s'ils devaient payer certains frais.",
    ],
  },
  {
    title: "Études communautaires",
    org: "Communauté de Wanjagenia",
    place: "Manyoro, Ghana",
    dates: "mai 2015 – juil. 2016",
    points: [
      "J'ai mené une évaluation des besoins de la communauté de Wanjagenia.",
      "J'ai réalisé un recensement de la population et des logements de la communauté.",
      "J'ai rédigé un profil de la communauté et un projet de développement pour elle.",
    ],
  },
];

export const education = [
  {
    degree: "Doctorat en informatique, spécialité science des données",
    school: "Boise State University, Boise, Idaho",
    date: "mai 2026",
    notes: [
      "Thèse : From the cosmos to the canopy: quantifying uncertainty across cosmological and environmental systems (Du cosmos à la canopée : quantifier l'incertitude dans les systèmes cosmologiques et environnementaux).",
      "Examen de synthèse : calibration des profils de densité des halos de matière noire.",
      "Directrice : Pr Nancy F. Glenn. Moyenne 4,0/4,0.",
    ],
  },
  {
    degree: "Master en sciences mathématiques (avec distinction)",
    school: "African Institute for Mathematical Sciences (AIMS), Kigali, Rwanda",
    date: "févr. 2021",
    notes: [
      "Mémoire : Credit risk modeling in microfinance: a case study of a microfinance institution in Ghana (Modéliser le risque de crédit en microfinance : le cas d'une institution de microfinance au Ghana).",
      "Directrice : Pr Corina Constantinescu (University of Liverpool). Boursier de la Mastercard Foundation, entièrement financé.",
    ],
  },
  {
    degree: "Licence en sciences actuarielles (mention très bien)",
    school: "University for Development Studies, Tamale, Ghana",
    date: "sept. 2014 – juil. 2018",
    notes: [
      "Mémoire : modélisation par la loi gamma, analyse et prévision des séries temporelles des pluies dans la Tamale Metropolitan Assembly, Ghana.",
      "Directeur : Dr Ernest Zamanah. Moyenne 4,58/5,0.",
    ],
  },
];

export const pubWords = {
  cited: "Cité plus de 100 fois.",
  dataset: "Jeu de données :",
  review: "En cours d'évaluation :",
  prep: "En préparation :",
  submitted: "Soumis à IEEE JSTARS et présenté à l'AGU 2025.",
  presented: "Présenté à l'AGU 2024, au BSU Graduate Showcase 2025 et à Hackforth pendant le Treefort Music Fest 2025.",
};

export const talks = [
  ["août 2026", "Co-présentateur, Research Software Africa (RSAfrica26), en ligne"],
  ["déc. 2025", "Co-présentateur, congrès annuel de l'AGU, La Nouvelle-Orléans"],
  ["nov. 2025", "Poster, Pacific Northwest Water Summit, Boise State University"],
  ["avr. 2025", "Organisateur principal, hackathon Research Computing et SIAM BSU, Boise State University"],
  ["mars 2025", "Poster, Hackforth Graduate Tech Showcase au Treefort Music Fest, Boise"],
  ["déc. 2024", "Présentation éclair et poster électronique, congrès annuel de l'AGU, Washington"],
  ["nov. 2024", "Participant, Supercomputing (SC24), Atlanta"],
  ["juil. 2024", "Poster, International HPC Summer School, Kobe, Japon"],
  ["avr. 2024", "Poster sur la calibration de la masse des halos de matière noire, BSU Graduate Showcase"],
  ["nov. 2023", "Coach et mentor, défi de modélisation SCUDEM VIII 2023"],
  ["juin 2023", "Participant, Cluster Cosmology Workshop, University of Arizona"],
  ["juin 2023", "Participant, Cosmology Summer School, University of Michigan"],
  ["août 2022", "Participant, La Serena School for Data Science, en ligne"],
  ["juil. 2022", "Participant, DeepHyper Automated ML Workshop, en ligne"],
  ["juin 2022", "Co-organisateur et intervenant, Cluster Cosmology Workshop de Boise State University"],
  ["juin 2022", "Participant, Summer School in Astrostatistics and Astroinformatics, Center for Astrostatistics, Pennsylvania State University"],
  ["juil. 2021", "Participant, 4e école d'été de l'Institute of Space Sciences : l'intelligence artificielle pour l'astronomie, en ligne"],
];

export const leadership = [
  ["Cofondateur et formateur", "Center for Computational Research and Education (CCRE)", "Dirige chaque année un programme en ligne de six semaines de formation et de recherche en HPC (de mai à juin) pour des étudiants et de jeunes chercheurs en Afrique. Enseigne Linux, le calcul à distance, l'usage des grappes de calcul, l'ordonnancement des tâches, le calcul parallèle, le débogage et la recherche reproductible, et encadre des projets d'équipe sur de vraies ressources HPC qui se terminent par un symposium de recherche."],
  ["Président (mars 2024 – juil. 2025), vice-président (mars 2023 – mars 2024), responsable des événements (avr. 2022 – mars 2023)", "SIAM Student Chapter, Boise State University", ""],
  ["Vice-président (août 2024 – juil. 2025)", "International Students Association, Boise State University", ""],
  ["Mentor (juil. 2024 – mai 2025)", "International Students Peer Mentorship Program, Boise State University", ""],
  ["Bénévole (sept. 2024 – mai 2025)", "Soirées scientifiques (STEM Nights) pour les écoles primaires et les familles réfugiées, Boise", ""],
  ["Délégué des étudiants (sept. 2019 – juil. 2020)", "AIMS Rwanda, 4e promotion", ""],
  ["Vice-président (avr. 2017 – avr. 2018)", "Actuarial Science Students' Association of Ghana (ASSAG), section de l'UDS", ""],
  ["Membre (mars 2015 – juil. 2018)", "Transformational Leadership International (TLI), section de l'UDS", ""],
];

export const awards = [
  ["déc. 2025", "Bronco Spirit Award pour l'excellence universitaire et le leadership, Boise State University"],
  ["août 2021", "Financement du département de l'Énergie des États-Unis (subvention DE-SC0021916) pour mon doctorat"],
  ["mars 2020", "Certificats IBM en science des données, apprentissage automatique et apprentissage profond"],
  ["févr. 2020", "Certificat Dataquest en science des données"],
  ["août 2019", "Boursier de la Mastercard Foundation, master entièrement financé à AIMS Rwanda"],
  ["nov. 2018", "Prix Prudential Actuarial Support Scheme (PASS) pour l'excellence en sciences actuarielles, Ghana"],
  ["nov. 2013", "Meilleur élève au West African Senior School Certificate Examination (WASSCE), Business Senior High School (BISCO), Tamale, Ghana"],
];

export const skills = [
  ["Apprentissage automatique", "XGBoost, forêt aléatoire, AdaBoost, gradient boosting, apprentissage profond (U-Net, CNN, MLP), classification, modèles d'attrition et de risque de crédit, réglage des hyperparamètres, déséquilibre des classes (SMOTENC)"],
  ["Statistique", "Inférence bayésienne, MCMC, quantification de l'incertitude par ensembles, analyse de survie (risques proportionnels de Cox), inférence causale, prévision de séries temporelles"],
  ["Évaluation de l'IA", "Évaluation de LLM par grilles, données de retour humain (RLHF) et d'ajustement supervisé, conception de tests de référence et de vérificateurs, revue de trajectoires d'agents, écriture de skills pour Claude et ChatGPT"],
  ["Langages et bibliothèques", "Python, R, SQL, MATLAB, PyTorch, TensorFlow, Keras, scikit-learn, NumPy, Pandas, Xarray, notions de C++ et de HTML"],
  ["Géospatial", "Rasterio, GeoPandas, GDAL, PDAL, ArcGIS, LAStools, données Sentinel-2, MODIS, GOES-R, GEDI et ICESat-2"],
  ["Informatique et outils", "Linux, Slurm, grappes HPC, AWS, Git, GitHub, VS Code, Jupyter, R Shiny, Power BI, Tableau, Matplotlib, Seaborn, Excel, SPSS, GRETL, Minitab, EasyFit, LaTeX, Microsoft Office, LibreOffice, Windows et macOS"],
];
