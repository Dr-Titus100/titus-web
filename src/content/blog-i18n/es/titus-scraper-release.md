---
title: "titus-scraper: lo que dicen la gente y las noticias sobre un tema"
description: "Una herramienta gratuita y de código abierto que estudia lo que dicen la gente y las noticias sobre un hashtag, un tema o una cuenta, y escribe un informe al estilo de una noticia."
---

*Escrito en diciembre de 2026 para la versión 2.7.0.*

titus-scraper ya está disponible, gratis y con código abierto bajo la licencia MIT. Le das un hashtag (como #BlackLivesMatter, #FixTheCountryNow o #MakeAmericaGreatAgain), un tema (como "semana laboral de cuatro días") o una cuenta pública. Recoge publicaciones públicas y artículos de noticias sobre él, revisa los datos, analiza el texto y escribe un informe que se lee como una noticia, con siete gráficos y sus fuentes. Funciona como skill para Claude y ChatGPT, como plugin para Claude Code y Codex, y como herramienta de línea de comandos para cualquiera que tenga Python.

También puedes usar partes sin instalar nada. Las páginas de titus-scraper en mi sitio web, [titusnyarkonde.com/es/tools/titus-scraper](https://titusnyarkonde.com/es/tools/titus-scraper/), te dejan analizar tus propias publicaciones en el navegador, planear un estudio completo, consultar cada fuente que lee y ver un recorrido de cuatro minutos y medio por todas sus funciones. El código está en GitHub, en [github.com/Dr-Titus100/titus-scraper](https://github.com/Dr-Titus100/titus-scraper).

## Por qué la hice

Trabajé como analista de datos en KCB Bank, Ruanda (hoy BPR Bank, Ruanda) durante más o menos un año, de julio de 2020 a junio de 2021. Mi primer proyecto fue desarrollar una herramienta de informes sobre redes sociales. El banco quería medir la interacción en redes sociales y lo que sentían los clientes sobre sus productos y servicios. Los únicos datos disponibles venían del servicio de atención al cliente. Mostraban por qué solían llamar los clientes para quejarse o preguntar. Cada registro era el resumen de la llamada que hacía un agente de atención al cliente, con sus propias palabras. Esos resúmenes son difíciles de analizar, y un análisis de sentimiento sobre ellos mediría sobre todo el tono de los agentes. Así que recurrimos a los datos de redes sociales. Extrajimos comentarios y publicaciones de las cuentas del banco en redes sociales (sobre todo en X, antes Twitter). Recogimos los comentarios de los clientes en las publicaciones del banco, junto con las publicaciones que mencionaban al banco o usaban sus hashtags, y los analizamos. Más tarde construimos un panel en R Shiny que extraía los datos cada semana y mostraba el análisis, como el sentimiento de las publicaciones. Disfruté el proyecto, y me dio experiencia práctica real en la industria.

En general, los investigadores, los periodistas, los estudiantes y las organizaciones suelen querer saber cómo va una conversación. ¿Cuánta gente habla de un hashtag? ¿Está casi toda a favor o en contra? ¿Qué contaron las noticias, y cuándo llegó el interés a su punto más alto? Responder a esas preguntas suele significar manejar varias plataformas, cada una con sus reglas, y después limpiar los datos y hacer el análisis a mano.

Recoger publicaciones públicas también trae obligaciones reales. Cada plataforma tiene sus condiciones de uso, algunos datos pertenecen a personas que nunca esperaron acabar en un estudio, y una cita de un usuario corriente se puede buscar hasta llegar a su autor. Quería una sola herramienta que hiciera todo el trabajo y metiera esas obligaciones en cada paso, para que la forma fácil de hacer un estudio fuera también la cuidadosa.

## ¿Qué ha cambiado desde mi época en KCB Bank?

Avancemos hasta hoy. Con herramientas de IA al alcance de todos, decidí convertir mi experiencia en KCB Bank en una skill de código abierto para Claude y ChatGPT, que cualquiera puede usar también desde una terminal (o línea de comandos). La idea es escribir un informe al estilo de una noticia sobre cualquier tema o hashtag. Piensa en ella como un reportero de noticias con IA y de código abierto. Para mi sorpresa, han cambiado muchas cosas. Algunos sitios web y redes sociales que antes extraíamos con facilidad ahora prohíben la extracción automatizada o tienen una política explícita en contra. X (antes Twitter) era de las más fáciles de extraer, e incluso había paquetes de R y Python hechos solo para ella. Ahora X, LinkedIn, Facebook y TikTok tienen políticas estrictas en contra. LinkedIn y Meta incluso han demandado a empresas y a particulares por extraer datos. El caso más conocido, [hiQ Labs contra LinkedIn](https://www.proskauer.com/blog/hiq-and-linkedin-reach-proposed-settlement-in-landmark-scraping-case), terminó en diciembre de 2022 con una sentencia de 500.000 dólares contra hiQ, que además aceptó dejar de extraer datos de LinkedIn y borrar los que había recogido. En 2022, Meta también consiguió una orden judicial que frenó a una empresa de extracción por encargo llamada Octopus ([TechCrunch](https://techcrunch.com/2024/02/26/meta-drops-lawsuit-against-web-scraping-firm-bright-data-that-sold-millions-of-instagram-records/)). Muchos sitios web tienen además un archivo robots.txt que prohíbe la extracción automatizada sin permiso. Facebook permite recoger datos para investigación académica, pero los datos se tienen que analizar en la propia plataforma de Facebook y no pueden salir de ella. YouTube prohíbe crear métricas nuevas con sus datos. X solo permite recoger datos con una clave de API y con permiso, así que recoger datos de X ahora cuesta dinero. En diciembre de 2026, [la API de X](https://docs.x.com/x-api/getting-started/pricing) cobra 0,005 dólares por cada publicación que devuelve, así que 100.000 publicaciones cuestan unos 500 dólares. Estas restricciones se convirtieron en el mayor límite de titus-scraper. En el resto de esta entrada, explico cómo trabajé dentro de ellas. Quería construir una herramienta útil y hacer todo lo posible por evitar cualquier infracción que pudiera acabar en una demanda. No quiero estar del lado equivocado de la ley.

## Cómo es un estudio

Cada estudio tiene su propia carpeta y pasa por cuatro etapas.

**1. Planear y aprobar.** La herramienta escribe un plan de estudio breve (un protocolo) y una lista de las fuentes que leerá. Anota la revisión ética, que puede estar aprobada, exenta, no ser investigación con personas o estar pendiente. Antes de que se use cualquier fuente, alguien tiene que leer sus condiciones y aprobarla, y anotar en qué se basa la aprobación: tu propia lectura de las condiciones, la decisión de un comité de ética, la aprobación por escrito de la plataforma o una licencia. Una fuente sin aprobación nunca se usa, y cada dirección web necesita su propia aprobación.

**2. Recoger.** Lee publicaciones y artículos solo por las vías que cada fuente ofrece para las máquinas: API oficiales, canales públicos y mapas del sitio. Va a un ritmo educado. Un ensayo previo enumera cada sitio web con el que contactaría. Una fuente a la que le falta una clave se salta, y la herramienta explica cómo añadirla.

**3. Revisar y analizar.** Una revisión de calidad muestra lo que quitó cada paso de limpieza, los huecos en las fechas, las peticiones fallidas y cuánto dominan los datos unas pocas cuentas o medios. Después se ejecuta el análisis (más sobre esto abajo).

**4. Leer, escribir e informar.** Antes de mirar ninguna cifra, Claude o ChatGPT lee un paquete de publicaciones y titulares reales, de las fuentes cuyas condiciones permiten el uso de IA. Después sintetiza y escribe la historia como lo haría una redacción y construye el informe como PDF, archivo de Word, archivo Markdown, página web o archivo LaTeX.

Con Claude, Claude Code, ChatGPT o Codex, lo pides con palabras normales, por ejemplo:

> Usa titus-scraper para estudiar #BlackLivesMatter en Bluesky, Mastodon, GDELT y GhanaWeb durante los últimos seis meses.

Claude o ChatGPT pregunta por la revisión ética y por las aprobaciones de las fuentes antes de recoger nada. También puedes pedir un número de publicaciones ("necesito 100 publicaciones") o un archivo de Word en vez de un PDF.

## De dónde salen los datos

La herramienta lee publicaciones sociales de Bluesky y Mastodon, y de YouTube y Reddit cuando tienes la aprobación adecuada de esas plataformas. Reddit tiene previsto empezar a retirar el acceso a su Data API el 12 de enero de 2027, y la herramienta te avisa antes de esa fecha. Para las noticias, lee GDELT (un índice gratuito de titulares de noticias de más o menos los últimos tres meses), la API del New York Times con una clave, la API del Guardian con una licencia del Guardian, y los mapas del sitio y canales públicos de 165 medios de noticias en inglés de 80 países y regiones. Tú eliges los países. También lee blogs de WordPress.com, cualquier canal RSS (Really Simple Syndication) o Atom que le des y cualquier otro sitio que nombres.

Algunas plataformas conocidas faltan a propósito. X, LinkedIn, Facebook y TikTok no tienen una vía oficial y gratuita a las publicaciones públicas, así que la herramienta las deja fuera, y el informe lo dice. Threads e Instagram también están bloqueadas, incluidas sus API, y Medium también.

Para cada medio que conoce, la herramienta guarda un registro de lo que dicen sus condiciones y su robots.txt sobre la lectura automatizada y el uso de IA, con la fecha en que alguien los leyó. El registro está en un archivo que cualquiera puede abrir, `outlets.csv`. En la versión 2.7.0, los 165 medios se reparten en cuatro grupos:

- **Nunca se contactan (20).** Sus condiciones o su robots.txt prohíben la lectura automatizada, como Reuters, AP y la BBC.
- **Solo titulares (78).** Sus condiciones prohíben el uso de IA o la minería de datos, así que la herramienta lee solo sus titulares y los mantiene lejos de los modelos de IA y de Claude y ChatGPT.
- **Totalmente legibles (61).** La skill o herramienta puede recoger sus titulares, y sus artículos completos cuando apruebas cada sitio para ello. Solo 20 tienen condiciones que permiten el uso de IA y ninguna regla de robots.txt contra Claude y ChatGPT, así que solo esos 20 llegan a Claude y ChatGPT por defecto.
- **Aún sin revisar (6).** Sus sitios bloquean a los lectores automatizados, así que nadie pudo leer sus condiciones.

Los elementos de medios cuyo uso de IA se desconoce siguen contando en las cifras, pero Claude y ChatGPT no los leen. Antes de escribir, Claude y ChatGPT te dirán cuántas noticias dejaron fuera y te preguntarán si seguir sin ellas, revisar antes las condiciones de esos medios o incluirlas.

Cuando lee sitios de noticias, sigue el robots.txt de cada sitio (el archivo en el que un sitio dice qué pueden visitar los lectores automatizados) y trata como cerrado un sitio cuyo robots.txt no se puede leer. Espera al menos 10 segundos entre peticiones a un mismo sitio, comprueba si hay muro de pago y detiene todas las peticiones a un sitio que la bloquea. El texto completo de los artículos solo sale de los sitios que apruebas para ello.

La [página de fuentes](https://titusnyarkonde.com/es/tools/titus-scraper/sources/) de mi sitio web enumera cada fuente, la clave que necesita cada una y cada medio por país.

## Qué cubre el análisis

La skill o herramienta limpia el texto, une las publicaciones duplicadas, se queda con las publicaciones en inglés y marca las cuentas sospechosas sin eliminarlas. Después mide:

- **Quién habla.** El número de cuentas y medios únicos, la proporción de publicaciones originales, respuestas y republicaciones, la interacción y los sitios web que enlaza la gente.
- **Tono.** Si cada publicación es negativa, neutral o positiva, según un modelo de lenguaje entrenado con tuits. Cuando ese modelo no está instalado, usa VADER, un método más sencillo basado en palabras. Cada proporción viene con un rango del 95 % (intervalo de confianza), para que veas lo segura que es la cifra.
- **Emoción.** Siete emociones, según otro modelo de lenguaje.
- **Postura.** Si cada publicación está a favor, en contra o es neutral respecto a un objetivo que tú nombras.
- **Temas.** Los temas principales de las publicaciones, comprobados varias veces para ver si se sostienen.
- **Palabras distintivas.** Las palabras que distinguen a un grupo de otro, como partidarios y opositores, o una plataforma frente a las demás.
- **Redes de palabras y de hashtags.** Qué palabras suelen ir una detrás de otra, y qué hashtags aparecen juntos.
- **Titulares principales.** Titulares agrupados en historias entre medios y ordenados por cuántos medios las publicaron.
- **Solidez.** Las cifras principales recalculadas de nueve formas, como solo con originales, sin cuentas sospechosas o sin los cinco medios principales, para mostrar si un hallazgo depende de una pequeña parte de los datos.

Los modelos de IA se saltan los elementos de medios cuyas condiciones o robots.txt prohíben el uso de IA, y los elementos de YouTube salvo que YouTube lo haya aprobado.

**Nota:** Una "cuenta sospechosa" es una que se comporta como un bot, una cuenta de spam o parte de una campaña coordinada. Algunos ejemplos son una cuenta que publica mucho más de lo que publicaría una persona normal, o muchas cuentas que publican el mismo texto. La skill o herramienta no puede estar segura de que sean falsas, así que no las borra. Borrar por error a personas reales también sesgaría los resultados. En su lugar, pone una marca (una etiqueta) en esas cuentas. Los resultados principales incluyen a todo el mundo. Después, una de las pruebas de solidez recalcula las cifras principales sin las cuentas marcadas. Si los resultados apenas cambian, las cuentas sospechosas no son las que mueven el hallazgo. Si cambian mucho, el informe lo dice.

Las etiquetas de un modelo de lenguaje son estimaciones, así que la herramienta también prepara una revisión a mano, hecha por dos personas reales, como tú y un colega o dos asistentes de investigación. Funciona en tres pasos:

1. **Etiquetar.** La herramienta elige una muestra de publicaciones, y cada persona las etiqueta a mano (por ejemplo, como negativas, neutrales o positivas). Trabajan por separado, así que ninguna ve las respuestas de la otra.
2. **Comparar.** La herramienta mide cuánto coinciden las dos personas, más allá de lo que daría el azar. Si dos personas no se ponen de acuerdo en el tono de una publicación, la etiqueta que le pone un modelo tampoco es fiable.
3. **Corregir.** Las etiquetas humanas se convierten en la clave de respuestas. La herramienta comprueba cuántas veces acertó el modelo con cada publicación y ajusta las proporciones del modelo según sus errores habituales. Por ejemplo, a un modelo que etiqueta como negativas demasiadas publicaciones se le baja la proporción negativa.

Una medida que el modelo acierta con suficiente frecuencia entra en el informe. Una que solo es aceptable viene con una advertencia, y una que puntúa demasiado bajo se queda fuera de la historia. La skill o herramienta ofrece esta revisión antes de escribir el informe. Puedes saltártela, y entonces el informe dice que nadie revisó a mano las etiquetas del modelo.

## El informe

El informe empieza con una publicación al estilo de una noticia: el hallazgo principal, las historias principales, las líneas argumentales, lo que contaron las noticias, la postura de la gente, un resumen, los límites y las diez fuentes más relevantes. Cada informe tiene siete gráficos:

- **Volumen.** Publicaciones por día, semana o mes, con los picos y las noticias que hay detrás.
- **Nube de palabras.** Las palabras más usadas.
- **Términos principales.** Las palabras más usadas, contadas por el número de publicaciones y artículos que usan cada una.
- **Red de palabras.** Flechas de cada palabra a las palabras que suelen seguirla.
- **Mapa de hashtags.** Qué hashtags aparecen juntos, agrupados en comunidades.
- **Tono por plataforma.** La proporción de publicaciones negativas, neutrales y positivas en cada plataforma.
- **Tono a lo largo del tiempo.** El tono medio por día, semana o mes.

Cada gráfico tiene un pie y una explicación sencilla construida a partir de los datos. Si quieres todas las tablas, los métodos y cada fuente con su enlace, también puedes pedir el informe de análisis completo.

También puedes comparar de dos a cuatro temas, como #BlackLivesMatter y #MAGA. La herramienta hace de cada uno su propio estudio con las mismas fuentes, fechas y ajustes, y después los pone lado a lado: el tamaño de cada conversación y cuándo llega a su pico, en qué se diferencian el tono y la postura, y dónde se encuentran, como los elementos que encontraron las dos búsquedas, los hashtags compartidos y los medios que cubrieron los dos.

## Cómo protege a las personas

La herramienta solo lee material público. Nunca inicia sesión por nadie, nunca se salta un muro de pago, un límite de peticiones o un bloqueo, y nunca ignora el robots.txt.

Desde la versión 2.7.0, una tabla de permisos decide, paso a paso, qué puede hacer la herramienta con cada elemento: contarlo, incluirlo en las estadísticas, pasarle los modelos de IA, dejar que Claude o ChatGPT lo lea, transcribirlo o citarlo como fuente. Cada paso consulta la tabla antes de ejecutarse. También puedes limitar una aprobación a algunos pasos, por ejemplo solo contar y hacer estadísticas.

Los informes nombran y citan a figuras públicas, organizaciones y medios, con un enlace. Parafrasean a los usuarios corrientes y omiten sus nombres, porque una cita se puede buscar hasta llegar a quien la escribió. La herramienta no guarda los nombres visibles de las cuentas sociales salvo que se lo pidas. Si alguien pide que lo eliminen, un solo comando borra sus publicaciones de todos los archivos construidos con ellas. Antes de que salga un informe, la herramienta también quita las publicaciones enlazadas que se borraron después de recogerlas, y los elementos recogidos caducan al terminar el periodo de conservación, que es de 365 días salvo que fijes otro. Los elementos del Guardian se borran a las 24 horas, como exigen las condiciones del Guardian. Solo una carpeta de datos agregados, sin usuarios, nombres, enlaces ni texto de las publicaciones y con los recuentos menores de 10 ocultos, está pensada para compartirse.

## Tu responsabilidad como usuario

Los sitios marcados como permitidos en el registro de medios estaban permitidos en la fecha de publicación de la versión 2.7.0, según sus condiciones y su robots.txt en la fecha que muestra cada fila. Las condiciones, los archivos robots.txt y las reglas sobre el uso de IA cambian. Antes de recoger datos de un sitio, confirma que sigue permitiendo la recogida automatizada. Si no la permite, consigue primero un permiso por escrito del sitio o del titular de los derechos. El desarrollador de esta skill o herramienta no asume ninguna responsabilidad por la recogida de datos de sitios que no la permiten, ni por ningún otro mal uso de la herramienta.

## Pruébala en titus-web

Dos partes de titus-scraper funcionan directamente en mi sitio web, en tu navegador. Nada de lo que pegues o subas sale de tu ordenador.

- **[Probarlo](https://titusnyarkonde.com/es/tools/titus-scraper/try/)** analiza las publicaciones que pegues o un archivo CSV que abras. Muestra cómo coinciden los términos de búsqueda con cada publicación, el tono con rangos del 95 % (intervalos de confianza), las palabras y hashtags más usados, una nube de palabras, la red de palabras y las publicaciones a lo largo del tiempo. Una muestra de 34 publicaciones inventadas sobre carriles bici en una ciudad imaginaria te deja verla funcionar antes de usar tus propios datos.
- **[Planear un estudio](https://titusnyarkonde.com/es/tools/titus-scraper/plan/)** te pide el tema, las fuentes, los países y las fechas. Te da todos los comandos del estudio, una lista de las aprobaciones y claves que necesitas y una petición que puedes pegar en Claude o ChatGPT.

La recogida completa sigue ejecutándose en tu propio ordenador. Cada fuente tiene sus propias condiciones, claves y aprobaciones, que corresponden a la persona que hace el estudio, y los modelos de lenguaje más grandes son descargas pesadas.

## Cómo instalarla

La forma más sencilla es dar a Claude, Claude Code, ChatGPT o Codex el enlace del repositorio, https://github.com/Dr-Titus100/titus-scraper.git, y pedirle que instale la skill. Hace la instalación, o te guía en cualquier paso que no pueda hacer por sí mismo.

También puedes instalarla tú:

- **Claude y ChatGPT.** Descarga `titus-scraper.zip` y súbelo como skill.
- **Claude Code y Codex.** Añade el repositorio como marketplace de plugins e instala el plugin.
- **Línea de comandos.** Clona el repositorio e instala los paquetes de Python. Necesita Python 3.10 o posterior. Una autoprueba incluida ejecuta cada parte de la herramienta con datos de práctica y escribe un informe de ejemplo.

La [página de instalación](https://titusnyarkonde.com/es/tools/titus-scraper/install/) tiene los pasos para cada opción. Los entornos de código de Claude y ChatGPT (su entorno aislado) pueden limitar los sitios web a los que llega la herramienta, así que para un estudio completo funcionan mejor Claude Code, Codex o la línea de comandos en tu propio ordenador.

## Comentarios

Abre [Probarlo](https://titusnyarkonde.com/es/tools/titus-scraper/try/) y carga las publicaciones de muestra, o planea un estudio pequeño sobre un hashtag que sigas. Si una fuente falla, una cifra parece equivocada o un paso es difícil de seguir, abre una incidencia en [GitHub](https://github.com/Dr-Titus100/titus-scraper/issues) con lo que ejecutaste y lo que esperabas.
