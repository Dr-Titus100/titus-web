// The Experience page in Spanish. Each role lines up with the same role in src/data/profile.ts,
// which keeps the links and tags.
export const roles = [
  {
    title: "Creador de titus-humanizer y de otras skills de IA",
    org: "Proyecto independiente",
    place: "En remoto",
    dates: "2026 – actualidad",
    points: [
      "Escribí titus-humanizer, una skill de edición para Claude y ChatGPT que reescribe textos con palabras sencillas y conserva cada dato, cifra y nombre. Funciona en claude.ai, la app de escritorio de Claude, ChatGPT, Claude Code y Codex.",
      "Convertí mi experiencia como entrenador de IA, la guía de Wikipedia sobre señales de escritura con IA y el estudio StoryScope sobre ficción escrita por IA en seis reglas estrictas, cinco tipos de redacción débil y una serie de comprobaciones a nivel de relato.",
      "Escribí un script de Python sin dependencias que elimina caracteres ocultos, como los espacios de ancho cero, y puntúa de 0 a 1 los patrones de escritura de IA antes y después de cada reescritura.",
      "Construí este sitio web para que las personas sin Claude ni ChatGPT puedan usar la skill. El Checker ejecuta el mismo script de Python en el navegador con Pyodide, y la página Rewrite funciona con la clave de Gemini, Claude u OpenAI de cada visitante.",
    ],
  },
  {
    title: "Entrenador de IA (contratista independiente)",
    org: "Mercor",
    place: "En remoto",
    dates: "jul. 2026 – actualidad",
    points: [
      "Alcancé el nivel Gold en el balance de 2026 de Mercor. Quedé en el 8 % superior de los expertos pagados por ingresos de 2026, en el 9 % superior de los expertos en análisis de datos y en el 10 % superior de los expertos de Estados Unidos.",
      "Evalué textos escritos por modelos con rúbricas detalladas de calidad de redacción en más de 250 tareas de evaluación de LLM y más de 100 horas de trabajo, y quedé entre los mejores de Mercor tras completar 53 tareas en 30 días.",
      "Clasifiqué y edité respuestas de modelos según el cumplimiento de instrucciones, la calidad del razonamiento y la exactitud de los datos, y escribí comentarios estructurados sobre los fallos que encontré, para datos de ajuste fino supervisado y de retroalimentación humana.",
      "Me gané un puesto en un proyecto posterior de calidad de redacción por mi forma de escribir y por la precisión con la que detectaba problemas en textos generados por IA.",
    ],
  },
  {
    title: "Entrenador de IA (contratista independiente)",
    org: "Outlier AI",
    place: "En remoto",
    dates: "mar. 2026 – actualidad",
    points: [
      "Obtuve el estatus Beacon (antes Oracle) con una media de 4,0 sobre 5,0. Clasificaba pares de respuestas de LLM, escribía justificaciones basadas en pruebas y reescribía la respuesta preferida para datos de retroalimentación humana y de ajuste fino supervisado.",
      "Escribí tareas de referencia para modelos de frontera, como tareas de análisis de datos en una terminal Linux que verifican scripts deterministas de Python y preguntas de investigación de varios pasos con una sola respuesta verificable.",
      "Corregí trayectorias fallidas de agentes LLM hasta convertirlas en ejecuciones de referencia correctas, y escribí rúbricas y pruebas unitarias en Python que puntúan el uso de herramientas en varios pasos de un agente.",
    ],
  },
  {
    title: "Investigador afiliado, Unidad de Ciencias de la Tierra y del Medio Ambiente",
    org: "Lawrence Berkeley National Laboratory",
    place: "Berkeley, California",
    dates: "jul. 2025 – sept. 2025",
    points: [
      "Aumenté la resolución de los mapas de albedo de la superficie terrestre de la cuenca alta del río Colorado de 2 km (GOES-R) a 20 m (Sentinel-2) con un proceso de reducción de escala U-Net en dos etapas en PyTorch. Los mapas alcanzaron una correlación de 0,93 con las mediciones de campo.",
      "Combiné 21 meses de datos de tres satélites (GOES-R, MODIS y Sentinel-2) con flujos geoespaciales en Python que calculan el albedo a 20 m a partir de la reflectancia de superficie de Sentinel-2.",
      "Publiqué los mapas de albedo calculados y de escala reducida como un conjunto de datos abierto en Zenodo, y envié el método a IEEE JSTARS.",
    ],
  },
  {
    title: "Asistente de posgrado, Research Computing",
    org: "Boise State University",
    place: "Boise, Idaho",
    dates: "ago. 2024 – dic. 2025",
    points: [
      "Escribí y actualicé tutoriales de Python y Linux y guías de buenas prácticas para el supercomputador Borah, para que los nuevos investigadores empezaran a usarlo más rápido.",
      "Ayudé a estudiantes y profesores a resolver problemas en sus flujos de cálculo durante las horas de consulta semanales de HPC.",
      "Organicé actividades de divulgación sobre los servicios de Borah en todo el campus, y fui el organizador principal del hackatón de Research Computing y SIAM de abril de 2025.",
    ],
  },
  {
    title: "Profesor asistente, Computación Científica y Cosmología",
    org: "Departamento de Física, Boise State University",
    place: "Boise, Idaho",
    dates: "otoño 2023 – primavera 2024",
    points: [
      "Dirigí sesiones de laboratorio y tutoriales de Python para estudiantes de computación científica y cosmología.",
      "Atendí horas de consulta semanales para resolver los problemas que encontraban los estudiantes.",
      "Califiqué tareas y pruebas cortas.",
    ],
  },
  {
    title: "Investigador doctoral, Departamento de Computación",
    org: "Boise State University",
    place: "Boise, Idaho",
    dates: "ago. 2021 – may. 2026",
    points: [
      "Demostré que un sesgo de selección en la forma en que los sondeos identifican cúmulos de galaxias infla sus estimaciones de masa por lente gravitacional débil entre un 20 y un 50 % (entre un 20 y un 80 % a escalas superiores a 3 Mpc). Ajusté señales de lente apiladas de dos simulaciones cosmológicas (MiniUchuu y Cardinal) con MCMC bayesiano en emcee. Publicado como primer autor en Physical Review D (2026).",
      "Cuantifiqué la incertidumbre de los modelos en los tres proyectos de mi tesis (calibración de masas de cúmulos de galaxias, albedo de la superficie terrestre y altura de la vegetación en zonas áridas) con inferencia bayesiana, MCMC y métodos de conjunto.",
      "Combiné aprendizaje automático con altimetría láser satelital de GEDI e ICESat-2 para estimar la altura de la vegetación en zonas áridas y su incertidumbre, y presenté el trabajo en AGU 2024.",
    ],
  },
  {
    title: "Analista de datos",
    org: "KCB Bank Rwanda PLC (hoy BPR Bank Rwanda PLC)",
    place: "Kigali, Ruanda",
    dates: "jul. 2020 – jun. 2021",
    points: [
      "Construí un modelo de propensión al abandono para clientes de microcrédito y préstamos móviles que calculaba la probabilidad de que cada cliente se fuera, con un AUC de 0,986. Comparé siete clasificadores (XGBoost, AdaBoost, bosque aleatorio, árboles extremadamente aleatorios, árbol de decisión, k-NN y un perceptrón multicapa), y el banco adoptó el modelo para uso interno.",
      "Construí un panel que el equipo de atención al cliente usaba para responder a los clientes que llamaban para preguntar por qué el banco había rechazado su solicitud de préstamo. Los clientes que discutían una puntuación pasaban a un equipo de operaciones que revisaba cada caso.",
      "Eliminé unos seis meses de conciliaciones atrasadas con una herramienta de conciliación bancaria automática en R, que redujo el tiempo de proceso de 30 a 45 minutos por archivo a menos de 1 minuto.",
      "Construí paneles en R Shiny para los departamentos de atención al cliente, operaciones y riesgo de crédito, incluido un panel de redes sociales que seguía la participación y la opinión de los clientes.",
      "Construí una herramienta de transcripción en Python que convierte grabaciones de audio en documentos PDF o Word. Recursos Humanos la usó para transcribir las grabaciones de procedimientos disciplinarios.",
      "Construí un chatbot en Python con procesamiento del lenguaje natural (PLN) que responde preguntas habituales de atención al cliente, y escribí la documentación de usuario de cada herramienta que puse en marcha.",
    ],
  },
  {
    title: "Investigador de posgrado, modelización del riesgo de crédito",
    org: "African Institute for Mathematical Sciences (AIMS), con Innovative Microfinance Ltd., Ghana",
    place: "Kigali, Ruanda",
    dates: "ago. 2019 – feb. 2021",
    points: [
      "Clasifiqué a 4404 prestatarios de microcréditos en tres clases de riesgo con un 81 % de exactitud en la prueba y un AUC micropromedio de 0,96, comparando siete modelos con registros de préstamos de enero de 2012 a julio de 2018. El equipo de calificación crediticia de la entidad adoptó el modelo.",
      "Corregí un desequilibrio del 84 % a favor de la clase mayoritaria con SMOTENC, ajusté los hiperparámetros y ordené los factores de impago por importancia de permutación. La edad, el importe del préstamo y el tipo de interés anualizado fueron los más importantes en los tres mejores modelos.",
      "Con un modelo de riesgos proporcionales de Cox, encontré que los impagos aumentan después de seis meses de reembolso, y recomendé plazos de microcrédito de seis meses o menos.",
    ],
  },
  {
    title: "Profesor asistente",
    org: "Departamento de Estadística, University for Development Studies",
    place: "Navrongo, Ghana",
    dates: "sept. 2018 – ago. 2019",
    points: [
      "Dirigí tutoriales de econometría, probabilidad y del lenguaje de programación R.",
      "Ayudé a cinco estudiantes con sus proyectos de grado.",
      "Califiqué tareas y pruebas cortas.",
      "Ayudé en la administración diaria del departamento.",
    ],
  },
  {
    title: "Becario, Unidad de Reclamaciones de Seguro Médico",
    org: "Tamale Central Hospital",
    place: "Tamale, Ghana",
    dates: "may. 2017 – ago. 2017",
    points: [
      "Tramité reclamaciones de seguro médico y llevé el registro diario de los pacientes.",
      "Asigné salas y números de cama a los pacientes ingresados.",
      "Registré los diagnósticos y las recetas de los pacientes en HAMS, el sistema de historiales del hospital, para que pudieran recoger sus medicamentos en la farmacia.",
      "Revisé los registros de seguro médico de los pacientes para saber si tenían que pagar ciertas tarifas.",
    ],
  },
  {
    title: "Estudios comunitarios",
    org: "Comunidad de Wanjagenia",
    place: "Manyoro, Ghana",
    dates: "may. 2015 – jul. 2016",
    points: [
      "Hice una evaluación de necesidades para la comunidad de Wanjagenia.",
      "Realicé un censo de población y vivienda de la comunidad.",
      "Escribí un perfil de la comunidad y una propuesta de desarrollo para ella.",
    ],
  },
];

export const education = [
  {
    degree: "Doctorado en Computación, especialidad en Ciencia de Datos",
    school: "Boise State University, Boise, Idaho",
    date: "may. 2026",
    notes: [
      "Tesis: From the cosmos to the canopy: quantifying uncertainty across cosmological and environmental systems (Del cosmos al dosel: cuantificar la incertidumbre en sistemas cosmológicos y ambientales).",
      "Examen de candidatura: calibración de los perfiles de densidad de los halos de materia oscura.",
      "Directora: Prof. Nancy F. Glenn. Promedio 4,0/4,0.",
    ],
  },
  {
    degree: "Máster en Ciencias Matemáticas (con distinción)",
    school: "African Institute for Mathematical Sciences (AIMS), Kigali, Ruanda",
    date: "feb. 2021",
    notes: [
      "Tesis: Credit risk modeling in microfinance: a case study of a microfinance institution in Ghana (Modelización del riesgo de crédito en microfinanzas: el caso de una institución de microfinanzas en Ghana).",
      "Directora: Prof. Corina Constantinescu (University of Liverpool). Becario de la Mastercard Foundation con financiación completa.",
    ],
  },
  {
    degree: "Grado en Ciencias Actuariales (matrícula de honor)",
    school: "University for Development Studies, Tamale, Ghana",
    date: "sept. 2014 – jul. 2018",
    notes: [
      "Tesis: modelización con la distribución gamma y análisis y previsión de series temporales de las lluvias en la Tamale Metropolitan Assembly, Ghana.",
      "Director: Dr. Ernest Zamanah. Promedio 4,58/5,0.",
    ],
  },
];

export const pubWords = {
  cited: "Citado más de 100 veces.",
  dataset: "Conjunto de datos:",
  review: "En revisión:",
  prep: "En preparación:",
  submitted: "Enviado a IEEE JSTARS y presentado en AGU 2025.",
  presented: "Presentado en AGU 2024, el BSU Graduate Showcase 2025 y Hackforth en el Treefort Music Fest 2025.",
};

export const talks = [
  ["ago. 2026", "Copresentador, Research Software Africa (RSAfrica26), en línea"],
  ["dic. 2025", "Copresentador, reunión anual de AGU, Nueva Orleans"],
  ["nov. 2025", "Póster, Pacific Northwest Water Summit, Boise State University"],
  ["abr. 2025", "Organizador principal, hackatón de Research Computing y SIAM BSU, Boise State University"],
  ["mar. 2025", "Póster, Hackforth Graduate Tech Showcase en el Treefort Music Fest, Boise"],
  ["dic. 2024", "Charla relámpago y póster electrónico, reunión anual de AGU, Washington D. C."],
  ["nov. 2024", "Asistente, Supercomputing (SC24), Atlanta"],
  ["jul. 2024", "Póster, International HPC Summer School, Kobe, Japón"],
  ["abr. 2024", "Póster sobre la calibración de la masa de halos de materia oscura, BSU Graduate Showcase"],
  ["nov. 2023", "Entrenador y mentor, desafío de modelización SCUDEM VIII 2023"],
  ["jun. 2023", "Asistente, Cluster Cosmology Workshop, University of Arizona"],
  ["jun. 2023", "Asistente, Cosmology Summer School, University of Michigan"],
  ["ago. 2022", "Asistente, La Serena School for Data Science, en línea"],
  ["jul. 2022", "Asistente, DeepHyper Automated ML Workshop, en línea"],
  ["jun. 2022", "Coorganizador y ponente, Cluster Cosmology Workshop de Boise State University"],
  ["jun. 2022", "Asistente, Summer School in Astrostatistics and Astroinformatics, Center for Astrostatistics, Pennsylvania State University"],
  ["jul. 2021", "Asistente, 4.ª escuela de verano del Institute of Space Sciences: inteligencia artificial para la astronomía, en línea"],
];

export const leadership = [
  ["Cofundador e instructor", "Center for Computational Research and Education (CCRE)", "Dirige cada año un programa en línea de seis semanas de formación e investigación en HPC (de mayo a junio) para estudiantes e investigadores jóvenes de África. Enseña Linux, computación remota, uso de clústeres, planificación de trabajos, computación paralela, depuración e investigación reproducible, y guía proyectos en equipo con recursos HPC reales que terminan en un simposio de investigación."],
  ["Presidente (mar. 2024 – jul. 2025), vicepresidente (mar. 2023 – mar. 2024), responsable de eventos (abr. 2022 – mar. 2023)", "SIAM Student Chapter, Boise State University", ""],
  ["Vicepresidente (ago. 2024 – jul. 2025)", "International Students Association, Boise State University", ""],
  ["Mentor (jul. 2024 – may. 2025)", "International Students Peer Mentorship Program, Boise State University", ""],
  ["Voluntario (sept. 2024 – may. 2025)", "Noches de ciencia (STEM Nights) para escuelas primarias y familias refugiadas, Boise", ""],
  ["Representante de los estudiantes (sept. 2019 – jul. 2020)", "AIMS Rwanda, 4.ª promoción", ""],
  ["Vicepresidente (abr. 2017 – abr. 2018)", "Actuarial Science Students' Association of Ghana (ASSAG), sección de la UDS", ""],
  ["Miembro (mar. 2015 – jul. 2018)", "Transformational Leadership International (TLI), sección de la UDS", ""],
];

export const awards = [
  ["dic. 2025", "Bronco Spirit Award a la excelencia académica y el liderazgo, Boise State University"],
  ["ago. 2021", "Financiación del Departamento de Energía de Estados Unidos (subvención DE-SC0021916) para mi doctorado"],
  ["mar. 2020", "Certificados de IBM en ciencia de datos, aprendizaje automático y aprendizaje profundo"],
  ["feb. 2020", "Certificado de Dataquest en ciencia de datos"],
  ["ago. 2019", "Becario de la Mastercard Foundation, máster con financiación completa en AIMS Rwanda"],
  ["nov. 2018", "Premio Prudential Actuarial Support Scheme (PASS) a la excelencia en Ciencias Actuariales, Ghana"],
  ["nov. 2013", "Mejor estudiante en el West African Senior School Certificate Examination (WASSCE), Business Senior High School (BISCO), Tamale, Ghana"],
];

export const skills = [
  ["Aprendizaje automático", "XGBoost, bosque aleatorio, AdaBoost, gradient boosting, aprendizaje profundo (U-Net, CNN, MLP), clasificación, modelos de abandono y de riesgo de crédito, ajuste de hiperparámetros, desequilibrio de clases (SMOTENC)"],
  ["Estadística", "Inferencia bayesiana, MCMC, cuantificación de la incertidumbre con conjuntos, análisis de supervivencia (riesgos proporcionales de Cox), inferencia causal, previsión de series temporales"],
  ["Evaluación de IA", "Evaluación de LLM con rúbricas, datos de retroalimentación humana (RLHF) y de ajuste fino supervisado, diseño de pruebas de referencia y verificadores, revisión de trayectorias de agentes, creación de skills para Claude y ChatGPT"],
  ["Lenguajes y bibliotecas", "Python, R, SQL, MATLAB, PyTorch, TensorFlow, Keras, scikit-learn, NumPy, Pandas, Xarray, nociones de C++ y HTML"],
  ["Geoespacial", "Rasterio, GeoPandas, GDAL, PDAL, ArcGIS, LAStools, datos de Sentinel-2, MODIS, GOES-R, GEDI e ICESat-2"],
  ["Computación y herramientas", "Linux, Slurm, clústeres HPC, AWS, Git, GitHub, VS Code, Jupyter, R Shiny, Power BI, Tableau, Matplotlib, Seaborn, Excel, SPSS, GRETL, Minitab, EasyFit, LaTeX, Microsoft Office, LibreOffice, Windows y macOS"],
];
