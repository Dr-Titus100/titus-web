---
title: "titus-humanizer: reescrituras sencillas que conservan cada dato"
description: "Qué cambia la herramienta gratuita titus-humanizer, qué deja intacto, cómo puntúa un texto y cuatro formas de usarla."
---

*Escrita por primera vez el 13 de noviembre de 2026, para la v1.3.0, y actualizada el 4 de diciembre de 2026, para la v1.5.0.*

titus-humanizer ya está disponible, gratis y como código abierto con la licencia MIT. Es una habilidad (skill) de edición para Claude y ChatGPT que corrige un texto para que parezca escrito por una persona cuidadosa que habla claro. Conserva cada dato, cifra y nombre del original, quita los caracteres ocultos antes de empezar y da al texto una puntuación de hábitos de IA de 0 a 1 antes y después de la edición, para que veas qué cambió. Por defecto edita poco y conserva cada frase que ya funciona. También puede revisar un borrador, dar comentarios sin reescribir, escribir con palabras cortas y sencillas, comprobar la rareza de las palabras, parafrasear y ajustar un texto a una longitud exacta o máxima. Todos los modos funcionan con texto pegado o con un archivo PDF, Word, Markdown o LaTeX.

La versión más reciente es la v1.5.0. El código, las reglas y las pruebas están en GitHub, en [github.com/Dr-Titus100/titus-humanizer](https://github.com/Dr-Titus100/titus-humanizer), y puedes probarla sin instalar nada en [titusnyarkonde.com](https://titusnyarkonde.com/es/tools/titus-humanizer/).

<img src="../../../media/titus-humanizer-promo-highlights-v1-5.gif" alt="Momentos del recorrido por titus-humanizer: una reescritura con sus patrones marcados, la puntuación de hábitos de IA de un correo de ejemplo, un relato antes de la reescritura, los seis modos, los tipos de archivo que acepta y los pasos de instalación" width="720" height="405" style="height: auto" loading="lazy">

## Por qué la hice

Llevo meses trabajando como entrenador de IA, y he aprendido mucho sobre lo que hace que los modelos de IA suenen robóticos. Reconozco a simple vista mucho texto escrito por IA, a veces tras leer solo las primeras frases. Lo cierto es que las personas a veces suenan igual y también escriben como robots. Por ejemplo, frases como "I hope this helps" (espero que te sirva) y "Let me know if you have any questions" (avísame si tienes alguna pregunta) suelen clasificarse como frases de chatbot, pero las personas escriben exactamente esas frases todo el tiempo en correos y chats. No es raro que los detectores de IA den tantos falsos positivos. Así que decidí aportar mi voz y ayudar a la gente a escribir textos más sencillos y mejores.

Hoy mucha escritura pasa en algún momento por un modelo de IA, y los lectores han aprendido a reconocer el resultado. Las señales son conocidas: una raya en una de cada dos frases, "It's not just a tool, it's a movement", "In today's fast-paced world", "plays a vital role", una oferta final de seguir ayudando. Cada una es pequeña. Juntas hacen que un párrafo parezca genérico, y hacen que el lector confíe menos en él.

Muchas herramientas que prometen arreglar esto cambian palabras por sinónimos. Eso deja la estructura en su sitio, y la estructura suele ser el problema mayor. El estudio StoryScope (Russell, Rajendhran, Pham, Iyyer y Wieting, COLM 2026) muestra hasta qué punto. Los investigadores tomaron 10 272 relatos breves escritos por personas, pidieron a cinco modelos que escribieran un relato a partir de la misma consigna que cada uno y compararon los dos conjuntos. Un clasificador que solo veía las decisiones narrativas, sin ningún rasgo de estilo, separó los relatos de IA de los humanos con un 93,2 % de macro-F1. Cuando Gemini reescribió 278 de sus propios relatos para quitar clichés, prosa recargada y explicaciones redundantes, la detección solo bajó del 95,5 % al 93,9 %. Pulir las frases dejó en su sitio las decisiones de la historia.

Por eso titus-humanizer trabaja en tres niveles: la palabra, la frase y, en los relatos y textos de reflexión, lo que el texto elige decir.

## Ediciones ligeras por defecto

Desde la v1.4.0, la herramienta edita poco salvo que pidas más. Conserva cada frase que ya cumple las reglas, junto con tus palabras, tus matices, tus opiniones, el orden de las ideas y los saltos de párrafo, y cambia solo la redacción que incumple una regla. Si pides una reescritura completa ("Rewrite this fully") o dices que un modelo escribió el borrador, reescribe con palabras sencillas de principio a fin. El informe dice qué tipo de edición hizo.

La herramienta nunca inventa detalles, así que un borrador vago sigue siendo vago a menos que aportes datos. Después del informe hace dos o tres preguntas cortas sobre detalles que solo tú conoces, como "How many students used the room last term?" (¿cuántos alumnos usaron la sala el trimestre pasado?), e incorpora tus respuestas en la siguiente pasada.

## Lo que hace

Cada edición pasa por los mismos cinco pasos.

**1. Limpieza de caracteres ocultos.** El texto copiado de herramientas de IA, de PDF y de páginas web suele llevar caracteres que no se ven, como espacios de ancho cero, marcas de orden de bytes, controles de dirección del texto, espacios raros y letras de aspecto parecido, como una "а" cirílica dentro de una palabra inglesa. Estropean las búsquedas, el corrector ortográfico y el recuento de palabras. La herramienta los quita y deja intactos los emojis, otros alfabetos, el código, los enlaces y las rutas de archivo. El texto citado pertenece a su autor, así que la herramienta nunca lo toca. Aun así, la limpieza quita los caracteres ocultos dentro de una cita, porque no forman parte de las palabras citadas.

**2. Seis reglas firmes.** Estos patrones nunca aparecen en el resultado:

- rayas, puntos y comas, guiones usados como pausa entre oraciones, y puntos, barras o flechas entre elementos de una misma línea
- la fórmula "it's not X, it's Y" (no es X, es Y) y sus variantes
- títulos en forma de orden en diapositivas e informes
- eslóganes como "One team. One vision."
- matices como "illustrative" o "directional" aplicados a cifras reales
- frases de chatbot como "I hope this helps" y "Let me know if you have any questions"

Sin rayas ni puntos y comas, un texto puede acabar usando solo comas y puntos, así que la herramienta también usa los otros signos sencillos donde encajan: una pregunta de verdad, paréntesis para un inciso y dos puntos antes de una lista. Los intervalos de fechas como "Jul 2020 – Jun 2021" y las viñetas al principio de una línea cumplen estas reglas, así que los currículos conservan su formato.

**3. Decisiones de criterio sobre la redacción.** La redacción floja se divide en cinco categorías: torpe, recargada, vaga, innecesaria e ilógica. Cada una viene con una prueba, como "¿lo dirías en voz alta a un compañero?". La voz pasiva también es ahora una decisión de criterio. La herramienta nombra a quien hizo la acción cuando la pasiva lo oculta, y mantiene la pasiva donde el género la espera, como en un apartado de métodos o en un informe de laboratorio. También quita la importancia inflada ("a pivotal moment"), el tono promocional, las autoridades sin nombre ("experts say"), el vocabulario típico de la IA como "delve", "leverage" y "seamless", y costumbres como los comienzos y finales de plantilla. Eso incluye dos costumbres que las reescrituras de IA han adoptado en lugar de las antiguas: colas como ", which shows how much we care" y cierres que ofrecen algo, como "I'm happy to walk you through the numbers". La herramienta conserva tus matices y reacciones reales, como "I think" o "probably", y solo quita los matices amontonados y el relleno vacío.

**4. Patrones a nivel de la historia.** En la ficción, las cartas de presentación personal, los ensayos y los discursos, aplica lo que encontró StoryScope. Los relatos de IA tienden a enunciar su moraleja (77 % de los relatos de IA frente al 52 % de los humanos), a mostrar las emociones con montones de sensaciones corporales (81 % frente a 38 %), a recurrir al olfato (82 % frente a 57 %) y a resolver el final con la decisión y la aceptación interior del protagonista. La herramienta quita la lección explícita y elimina los olores decorativos y el tiempo que refleja el estado de ánimo. Sustituye un montón de sensaciones corporales por el sentimiento con tus propias palabras, unido a una acción o un detalle que ya está en el borrador, y evita una frase suelta como "She was afraid.", que se ha convertido en una costumbre propia de las reescrituras. Los cambios más grandes, como añadir una subtrama o reordenar los hechos, cambian la historia misma, así que los sugiere y solo los aplica cuando lo pides. Nunca inventa hechos, personajes ni referencias.

**5. Una puntuación de hábitos de IA de 0 a 1.** Un script de Python, que solo usa la biblioteca estándar, puntúa el original y la edición. La mayor parte de la puntuación viene de la densidad con que el texto usa los patrones anteriores. El ritmo de las frases, los comienzos de frase repetidos y la variedad de vocabulario forman el resto, y los currículos y las diapositivas se saltan la parte del ritmo. Las puntuaciones de 0,60 o más se consideran altas. El informe también enumera cualquier patrón de las reglas firmes que quede, comprueba el ritmo de la edición (en cada 100 palabras más o menos, al menos una frase de menos de 6 palabras y otra de más de 25, y nunca tres frases seguidas de longitud parecida) y da la proporción de tus palabras que la edición conservó. La herramienta hace una segunda pasada solo cuando queda un patrón de las reglas firmes. Si no queda ninguno pero la puntuación sigue siendo alta, lo dice y pregunta si quieres una segunda pasada.

## Modos que puedes pedir

Si no nombras ningún modo, la herramienta hace lo de siempre: una edición ligera, la limpieza de caracteres ocultos y la puntuación de hábitos de IA antes y después. Tiene siete modos. Cada uno se aplica solo a la petición en la que lo pides, salvo que le digas que lo mantenga.

- **Revisión.** Pregunta "Does this sound like AI?" o "Review this", y te da la puntuación y luego enumera cada problema con las palabras exactas, dónde están, la categoría y una versión más sencilla. No reescribe nada y señala lo que ya funciona. Si le traes un borrador revisado, te da la puntuación antigua y la nueva y dice qué problemas están resueltos, cuáles siguen y cuáles son nuevos.
- **Comentarios.** Cita cada problema y te hace una pregunta que puedes responder, sin proponer otra redacción, para que revises el texto tú mismo.
- **Corto y sencillo.** Palabras pequeñas, frases cortas, nada de relleno y listas de tres viñetas como máximo, para textos que tienen que ser fáciles de leer. Las frases cortas pueden no encajar en la escritura formal, pero se entienden con facilidad.
- **Comprobación de rareza.** Informa de la proporción de palabras que quedan fuera de las 5000 palabras más comunes del inglés, antes y después de una edición, y enumera las palabras menos comunes que la edición quitó, para que la herramienta pueda devolver tus palabras exactas. Por sí sola, la comprobación informa y no cambia nada. La lista de palabras viene de wordfreq, de Robyn Speer.
- **Más palabras poco comunes.** En un texto de 100 palabras o más con menos del 8 % de palabras raras, cambia palabras comunes y vagas por otras exactas y menos comunes, con el objetivo de llegar a un 14 % de palabras raras y sin pasar del 20 %. Cambia como mucho una palabra por frase, nunca usa vocabulario típico de la IA y enumera cada cambio para que puedas deshacerlo.
- **Paráfrasis.** Vuelve a decir un texto con palabras nuevas y en un orden nuevo, al estilo de QuillBot, y conserva cada dato, cifra, nombre y cita. No añade afirmaciones, sigue las reglas firmes y evita las palabras que prefieren las herramientas de paráfrasis, como "utilize" y "enhance". Una paráfrasis suele conservar entre el 40 % y el 70 % de las palabras del original en el mismo orden.
- **Longitud objetivo.** Edita, reescribe o parafrasea un texto hasta una longitud exacta o por debajo de un límite, en caracteres (con o sin espacios), palabras o páginas. Recorta el relleno antes que los datos y nunca inventa contenido para llegar a una longitud mayor. En un texto pegado, una página son unas 500 palabras, o 250 a doble espacio. En un archivo Word, LaTeX o PDF, usa el número real de páginas del documento.

Todos los modos funcionan también con archivos. Dale un archivo de texto plano, Markdown, LaTeX, Word o PDF, y te devuelve el mismo tipo de archivo con su formato, su marcado y sus comandos de LaTeX intactos. Un PDF vuelve como archivo Word o Markdown, porque un PDF no se puede editar directamente.

## Lo que deja intacto

Hay textos que no te corresponde reescribir. Las citas, los bloques de cita y los diálogos conservan sus palabras y su puntuación exactas, los escribiera quien los escribiera. La herramienta cambia solo las palabras que están fuera de una cita. Si una cita tiene un problema, la deja como está y señala el problema en sus notas. La puntuación también deja fuera el texto citado, así que una cita llena de frases de IA no cuenta en contra de tu edición. El código, las rutas de archivo, los enlaces y los emojis también pasan sin cambios, y la puntuación se los salta, así que una palabra como "robust" dentro de un enlace no cuenta.

El informe te avisa de que ha pasado. Cuando el texto tiene citas, código, rutas, enlaces o emojis, añade una línea como "Left as-is: 3 quotations". Si la edición cambió alguno, una línea "Changed in the rewrite" dice cuáles hay que restaurar.

## Un ejemplo

Este es un correo corto con patrones de IA tanto alrededor de sus citas como dentro de ellas. El ejemplo sigue en inglés, igual que el informe de la herramienta:

> I hope this message finds you well! I wanted to reach out to touch base regarding last week's feedback session, which was facilitated by our support team. The feedback underscores a pivotal moment for our scheduling tool, highlighting the need for a more seamless experience.
>
> Dr. Mensah wrote in her survey, "Our front desk told me, 'The new booking screen is robust; it just takes three clicks too many.' I agree with them." Moreover, she added that "the reminder texts are a game-changer — patients actually show up."
>
> Our account manager, Priya, summed it up in the debrief: 'When Dr. Mensah said "three clicks too many," she meant the reschedule flow, not the first booking.' It's not just a usability issue — it's a testament to how deeply rooted our workflows are in the clinic's day.
>
> In conclusion, the team is committed to leveraging these insights to elevate the experience. Please let me know if you have any questions!

Un modelo escribió la mayor parte de este correo, así que pedí una reescritura completa:

> Our support team ran a feedback session last week, and the main finding is that the scheduling tool takes too many steps.
>
> Dr. Mensah wrote in her survey, "Our front desk told me, 'The new booking screen is robust; it just takes three clicks too many.' I agree with them." She also wrote that "the reminder texts are a game-changer — patients actually show up."
>
> Our account manager, Priya, summed it up in the debrief: 'When Dr. Mensah said "three clicks too many," she meant the reschedule flow, not the first booking.' The extra steps are in rescheduling. The team will use this feedback to cut them.

Y el informe que va debajo:

```
AI-habit score: 0.80 (high) before, 0.03 (low) after
Patterns before: AI vocabulary (check in context) x7, inflated significance x3, em dash x1, reject-then-assert x1, chatbot residue x1, passive voice (check in context) x1
Patterns left after: none
Hard-rule patterns left: none
Rhythm check on the rewrite: passed
Words kept from the original: 27%
Hidden characters removed: none
Left as-is: 3 quotations
Note: the text is short, so the script dampened the score and it is less reliable.
titus-humanizer is a humanizer skill. It isn't an AI detector.
```

El saludo, "underscores a pivotal moment", "Moreover", la frase "not just X, it's Y" y la oferta final han desaparecido. Las tres citas, con sus citas anidadas, pasaron palabra por palabra, con su punto y coma y su raya intactos. Una edición ligera de un borrador escrito por ti conservaría muchas más de tus palabras que un 27 %.

## Cuatro formas de usarla

No necesitas Claude ni ChatGPT para empezar.

- **El Checker** de [titusnyarkonde.com](https://titusnyarkonde.com/es/tools/titus-humanizer/checker/) puntúa cualquier texto, marca cada patrón donde aparece y quita los caracteres ocultos. Funciona en tu navegador sin cuenta, y tu texto nunca sale de tu ordenador.
- **La página Rewrite** envía tu borrador y el reglamento completo a Gemini, Claude u OpenAI con tu propia clave de API, y luego puntúa el original y el resultado. Puedes pedir una edición ligera, una reescritura completa, una paráfrasis, una revisión o solo comentarios. El nivel gratuito de Google no cuesta nada, aunque Google puede usar el texto del nivel gratuito para mejorar sus productos.
- **Cualquier chatbot.** Copia el reglamento del sitio en Gemini, Copilot, Perplexity o lo que ya uses, y pídele que humanice tu texto. Una versión corta cabe en los asistentes con límite de mensaje.
- **Instálala.** La forma más sencilla es dar a Claude, Claude Code, ChatGPT o Codex el enlace del repositorio, https://github.com/Dr-Titus100/titus-humanizer.git, y pedirle que instale la herramienta. Cada versión incluye también `titus-humanizer.zip`, que puedes subir en claude.ai en Plugins > Skills o en ChatGPT en Plugins > Skills. En Claude Code se instala como complemento:

```
/plugin marketplace add Dr-Titus100/titus-humanizer
/plugin install titus-humanizer@titus-humanizer
```

Codex también la instala como complemento:

```
codex plugin marketplace add Dr-Titus100/titus-humanizer
codex plugin add titus-humanizer@titus-humanizer
```

El README tiene los pasos completos para cada caso, además de una configuración de Custom GPT para los planes que no admiten skills. Un Custom GPT necesita ahora tres archivos de conocimiento: las reglas, el script y la lista de palabras para la comprobación de rareza.

Una vez instalada, se usa pidiéndoselo. Estos son ejemplos de peticiones en inglés:

- "Humanize this:" seguido de tu texto devuelve una edición ligera, el informe corto y dos o tres preguntas sobre detalles.
- "Rewrite this fully" devuelve una reescritura completa con palabras sencillas.
- "Rewrite this and tell me what you changed" añade una lista de cambios.
- "Does this sound like AI?" devuelve una revisión que cita cada problema, nombra su categoría y da una versión más sencilla.
- "Give me feedback only" cita cada problema con una pregunta que te ayuda a arreglarlo tú mismo.
- "Here's my revised draft", después de una revisión, devuelve la puntuación antigua y la nueva y dice qué problemas arregló la revisión, cuáles siguen y cuáles son nuevos.
- "Keep it short and simple" devuelve frases cortas con palabras pequeñas.
- "Check word rarity" informa de la proporción de palabras menos comunes antes y después de una edición.
- "Use less common words" cambia palabras comunes y vagas por otras exactas y enumera cada cambio.
- "Paraphrase this" vuelve a decir el texto con palabras nuevas y conserva cada dato.
- "Cut this to 1,000 words" o "Make it exactly 500 characters" ajusta el texto a esa longitud.
- Cualquiera de estas peticiones con un archivo PDF, Word, Markdown o LaTeX adjunto devuelve el mismo resultado en el mismo tipo de archivo, con su formato intacto. Un PDF vuelve como archivo Word o Markdown.
- "Do a deeper rewrite of this story" permite los cambios estructurales.

## Qué mide la puntuación

La puntuación de hábitos de IA cuenta los patrones de escritura de IA a los que apunta esta herramienta, así que una puntuación más baja significa una escritura más sencilla y mejor. Sin embargo, una puntuación baja no demuestra que una persona escribiera el texto. titus-humanizer es una herramienta para humanizar textos. No es un detector de IA, y la puntuación no es el resultado de GPTZero, Turnitin ni ningún otro detector. La limpieza quita los caracteres invisibles, pero no quita los metadatos de los archivos. Esta herramienta no apunta a las marcas de agua de la IA, aunque puede ayudar a reducirlas. Las marcas de agua de la IA son invisibles a simple vista y se acumulan de forma estadística a lo largo del texto, así que es difícil atacarlas. Un texto puede parecer completamente normal y seguir teniendo marcas de agua de IA, y la única forma de detectarlas del todo es con un detector que conozca la clave secreta de la empresa de IA.

## Cómo se prueba

El repositorio tiene 141 pruebas automáticas que se ejecutan con Python 3.9 y 3.13 en cada cambio. Incluyen ejemplos de currículos, prosa, paráfrasis y longitud con el resultado de antes y después guardado, así que cualquier cambio en el script aparece como una diferencia. También comprueban que la escritura humana sencilla puntúa bajo, que las fechas y las viñetas de un currículo pasan, que cada cita de un original sobrevive palabra por palabra en su reescritura y que una edición ligera conserva al menos el 85 % de las palabras de un borrador sencillo. Las pruebas más nuevas crean pequeños archivos Word y PDF para comprobar la lectura y el recuento de páginas, y cubren las comprobaciones de rareza y de longitud.

La detección de citas falla en dos casos muy raros: tres niveles de citas anidadas que repiten comillas dobles rectas, y una marca de pulgadas dentro de una cita. En los dos, parte de la cita puede contar para la puntuación, y la edición sigue dejando la cita intacta. El README menciona los dos.

## Fuentes

Las reglas se basan en normas profesionales de escritura para editar texto generado por IA, en la página de Wikipedia [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing), que la herramienta parafrasea, y en el estudio [StoryScope](https://arxiv.org/abs/2604.03136). Todos los ejemplos de la herramienta son originales. La lista de palabras para la comprobación de rareza viene de [wordfreq](https://github.com/rspeer/wordfreq), de Robyn Speer, compartida con la licencia [Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Las fuentes están en inglés.

## Comentarios

Pega un borrador en el [Checker](https://titusnyarkonde.com/es/tools/titus-humanizer/checker/), o instala la herramienta y pídele que humanice algo que hayas escrito esta semana. Si una edición pierde un dato, se salta un patrón o marca algo que no debería, abre una incidencia en [GitHub](https://github.com/Dr-Titus100/titus-humanizer/issues) con el borrador y lo que esperabas. Esos pares de antes y después me ayudan a mejorar las reglas.
