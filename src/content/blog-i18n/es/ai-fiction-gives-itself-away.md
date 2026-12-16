---
title: "La ficción escrita por IA se delata por sus historias"
description: "Un estudio de 61 608 relatos halló que las decisiones de una historia, como su final o quién mueve la trama, separan la ficción de la IA de la humana incluso después de que un modelo de IA pula la prosa."
---

La mayoría de los consejos para detectar textos escritos por IA se fijan en las palabras. En inglés, eso significa "delve", "tapestry", las rayas o la fórmula "It's not X, it's Y". Un estudio nuevo hace una pregunta más difícil. Si se ignora por completo la redacción y solo se miran las decisiones de una historia (quién mueve la trama, cómo avanza el tiempo, cómo termina), ¿se puede seguir distinguiendo un relato humano de uno escrito por IA?

La mayoría de las veces, sí. El estudio, StoryScope, es obra de investigadores de la Universidad de Maryland y de Google DeepMind: Jenna Russell, Rishanth Rajendhran, Chau Minh Pham, Mohit Iyyer y John Wieting. El artículo se presentó en COLM 2026, un congreso sobre modelos de lenguaje ([arXiv 2604.03136](https://arxiv.org/abs/2604.03136)). Aquí explico qué hicieron, qué encontraron y qué significa para cualquiera que escriba o edite con IA. Todas las cifras que siguen proceden del artículo.

## Por qué importa ahora

La ficción escrita por IA ya ha llegado a los lectores. En marzo de 2026, la editorial Hachette retiró la novela de terror *Shy Girl* después de que se señalara que estaba generada por IA en un 78 % aproximadamente. El artículo la considera la primera novela publicada comercialmente que se canceló por acusaciones de uso de IA. En una muestra de 14 000 novelas autopublicadas en Amazon, la empresa de detección Pangram marcó casi el 20 % como generadas en gran parte por IA, un 41 % más que el año anterior.

La mayoría de los detectores de IA miran pistas superficiales, como la elección de palabras y los patrones de las frases. Esas pistas cambian cada vez que cambian los modelos, y una edición rápida puede borrarlas. El equipo de StoryScope quería saber si las decisiones más profundas de una historia dejan sus propias pistas.

## Cómo funcionó el estudio

**Seis versiones de cada relato.** El equipo partió de 10 272 relatos breves escritos por personas y publicados en libros. Para cada relato, un modelo de IA escribió una breve consigna que describía su idea básica. Después, cinco modelos de IA escribieron su propio relato a partir de cada consigna: Claude, GPT, Gemini, DeepSeek y Kimi. Junto con el original humano, eso dio seis versiones de cada relato, 61 608 relatos en total, con una media de unas 4750 palabras cada uno.

**Quitar la redacción.** A continuación, un modelo de IA convirtió cada relato en un resumen estructurado que cubría diez aspectos de la narración, como los personajes, las relaciones, la trama, el escenario, el tiempo y el punto de vista. El resumen conservaba lo que pasa en la historia y dejaba fuera cómo está escrita. Así el equipo pudo comparar las decisiones narrativas sin que el estilo estorbara.

**Escribir una lista de comprobación.** Un modelo de IA comparó en paralelo las seis versiones de 100 relatos y anotó en qué se diferenciaban. A partir de esas notas redactó preguntas sobre las decisiones narrativas, y el equipo redujo la lista a 304. Un ejemplo: "¿Con qué claridad expresa la historia sus temas o su moraleja?", que se responde en una escala del 1 al 5. Un modelo de IA respondió a todas las preguntas para todos los relatos. Sus respuestas eran coherentes de una ejecución a otra y coincidían mucho con las de revisores humanos.

**Entrenar un detector.** Por último, el equipo entrenó un detector con la mayoría de los relatos y lo probó con relatos que nunca había visto. En las pruebas principales eliminaron todas las preguntas sobre el estilo de escritura, para que el detector solo pudiera juzgar las decisiones narrativas. También seleccionaron 30 rasgos "centrales" que separan los relatos humanos de los cinco modelos de IA, y 75 rasgos de "huella" que señalan a un modelo de IA concreto.

## Qué encontraron

El artículo mide la detección con una puntuación llamada macro-F1. Va de 0 a 100, donde 100 significa que el detector etiquetó bien todos los relatos.

**Las decisiones narrativas bastan para delatar a la IA.** Sin ninguna información de estilo, el detector obtuvo 93,2 al distinguir relatos humanos de relatos de IA. Añadir el estilo lo subió a 96,0. Así que las decisiones narrativas contienen por sí solas alrededor del 97 % de la señal. Los 30 rasgos centrales por sí solos obtuvieron 84,8.

**La longitud no lo explica.** Cuando el equipo igualó la longitud de los relatos de IA con la de los humanos, la puntuación se mantuvo en 93,2.

**Pulir la prosa no lo esconde.** Este es el resultado que me parece más útil. El equipo tomó 278 relatos escritos por Gemini y pidió a Gemini que los revisara con LAMP, un método de edición construido a partir de ejemplos de escritores profesionales. LAMP se centra en siete tipos de problemas de la escritura de IA, como los clichés, las explicaciones repetidas y la prosa demasiado recargada. Antes de la edición, el detector obtenía 95,5 con estos relatos. Después de la edición obtuvo 93,9. Los relatos pulidos eran casi igual de fáciles de detectar porque, como dice el artículo, editar la prosa "no altera las decisiones narrativas estructurales" en las que se basa el detector.

**Las herramientas que leen las frases siguen funcionando mejor.** Los detectores entrenados con el texto real obtuvieron entre 99,7 y 99,9. Binoculars, un detector que no se entrenó con estos relatos, solo obtuvo 55,9. El punto fuerte de StoryScope es que puede explicarse. Cada una de sus decisiones remite a una decisión narrativa concreta, y esas decisiones deberían resistir más que las pistas superficiales a medida que cambian los modelos de IA.

## En qué se diferencian los relatos de IA de los humanos

Los 30 rasgos centrales se agrupan en unos pocos patrones claros.

**La IA explica la lección.** En el 77 % de los relatos de IA, el narrador deja claro el tema de la historia, frente al 52 % de los relatos humanos. Un relato sobre el duelo suele terminar con el narrador diciendo qué aprendió el personaje. Los personajes de los relatos de IA debaten grandes cuestiones filosóficas con más frecuencia (59 % frente a 34 %), y cuando la IA alude a otra obra, tiende a quedarse en lo vago (72 % frente a 50 %). En palabras de los autores, la IA "explica el significado en lugar de confiar en que el lector lo deduzca".

**Los escritores humanos dan más rodeos.** Los relatos de IA avanzan en línea recta de la causa al efecto. Suelen terminar porque el protagonista toma una decisión (69 % frente a 46 %), y a menudo terminan con el personaje alcanzando cierta comprensión o aceptación interior (47 % frente a 27 %). La mayoría de los relatos de IA no tiene ninguna subtrama (79 %, frente al 57 % de los relatos humanos). Los escritores humanos usan más retrospectivas, saltos en el tiempo e historias contadas en desorden, y están más dispuestos a dejar un final abierto. El ejemplo del artículo: un misterio escrito por una persona podría abrirse en el funeral y retroceder a lo largo de décadas, mientras que una IA lo cuenta en orden, de la primera pista a la gran revelación.

**La IA describe el cuerpo y los sentidos.** La IA muestra las emociones a través de sensaciones físicas con mucha más frecuencia (81 % frente a 38 %). Donde una persona podría escribir que un personaje "sintió miedo", la IA escribe un pecho que se encoge, un sudor frío y una lámpara que se apaga. Los escritores humanos nombran el sentimiento directamente el 29 % de las veces, frente al 8 % de la IA. La IA también recurre más al olfato (82 % frente a 57 %) y a un tiempo o unas habitaciones que reflejan el estado de ánimo de un personaje.

**Los escritores humanos mencionan el mundo real.** Las personas nombran libros y autores concretos casi el doble de veces (47 % frente a 24 %). La IA tiende a evitar nombrar marcas, lugares u obras reales. Las personas también rompen la cuarta pared con más frecuencia (67 % frente a 39 %) y se dirigen directamente al lector más a menudo (28 % frente a 7 %). Como lo dicen los autores, la IA "escribe como si nadie la estuviera mirando".

**Los relatos humanos son más variados.** Pasan por más lugares, usan más diálogo, conectan más subtramas con el tema (42 % frente a 21 %) y dan a más protagonistas una moral ambigua (59 % frente a 38 %).

## Todos los relatos de IA acaban en el mismo sitio

Los investigadores situaron cada relato en un mapa según sus decisiones narrativas. Los relatos de los cinco modelos de IA se agruparon en una zona estrecha, y los relatos humanos quedaron aparte. Incluso el modelo de IA más cercano a la escritura humana estaba más lejos de los relatos humanos que los dos modelos de IA más distintos entre sí.

Los relatos humanos también eran más inusuales. Alrededor de una cuarta parte de ellos (24,7 %) estaba entre el 10 % más raro de todos los relatos, frente al 7,1 % de los relatos de IA. Cuando el equipo comparó las seis versiones escritas a partir de la misma consigna, la versión humana fue la más inusual el 57,8 % de las veces. Por puro azar, eso ocurriría una vez de cada seis (16,7 %).

## Cada modelo de IA tiene sus propias costumbres

Distinguir entre las seis fuentes es más difícil. Usando solo las decisiones narrativas, el detector obtuvo 68,4 al identificar cuál de las seis había escrito un relato, y 77,3 al añadir el estilo. Adivinar al azar daría alrededor de 16,7. Los relatos humanos eran los más fáciles de identificar, seguidos de Claude y GPT. Gemini, DeepSeek y Kimi se confundían a menudo entre sí, y la confusión más común era entre Gemini y DeepSeek.

El artículo describe las costumbres de cada modelo:

- **Claude mantiene la calma.** Es el que más destaca de los cinco. Sus relatos crean la menor tensión, su voz narrativa es la más uniforme y sigue las tradiciones narrativas más de lo que las rompe (62 % de sus relatos, frente al 39 % a 56 % de los demás). Le gustan los epílogos, evita las secuencias de sueños y prefiere los finales tranquilos.
- **A GPT le gusta el cotilleo.** Usa los chismes y los rumores para mover la trama más que los demás (64 % frente a 44 % a 55 %). A menudo cuenta una historia como una mirada atrás a hechos de años o décadas antes, y escribe repartos numerosos como lo hacen las personas. También rompe las expectativas más que los otros modelos (41 % frente a 27 % a 36 %) y deja sin resolver las reconciliaciones.
- **Gemini, DeepSeek y Kimi son "trillizos",** pero cada uno tiene sus manías. DeepSeek revela pronto información de fondo importante, donde otros la guardan. Gemini escribe los finales más redondos, con cierres largos, y los escenarios más oscuros (88 % etiquetados como sombríos y opresivos). Kimi es el que menos manías tiene y queda en el centro del grupo de IA.

## Qué significa para escritores y editores

El estudio trata de la detección, pero sus resultados sirven como lista de comprobación para editar. Si un borrador empezó con IA, o si simplemente quieres que un relato parezca menos genérico, revisa estos puntos:

- Quita la línea en la que el narrador explica la lección y termina en el hecho, la imagen o la decisión.
- Nombra un sentimiento con sencillez en lugar de amontonar sensaciones corporales.
- Elimina los olores y el tiempo que solo están para crear ambiente.
- Nombra el libro, el lugar o la canción cuando te refieras a uno concreto.
- Deja un hilo abierto, deja que un hecho externo dé forma al final o cuenta parte de la historia en desorden.
- Conserva tus detalles raros y tus apartes al lector. Están entre lo más humano de un borrador.

La prueba de LAMP muestra por qué importa. Pulir las frases dejó en su sitio estas decisiones, y el detector siguió detectando los relatos editados casi igual de bien que los originales.

Construí la parte 6 de [titus-humanizer](https://github.com/Dr-Titus100/titus-humanizer) sobre estos resultados. En una reescritura normal, elimina las moralejas explícitas, los montones de sensaciones corporales, los olores decorativos y el tiempo que refleja el estado de ánimo. Los cambios más grandes, como añadir una subtrama, reordenar los hechos o abrir un final, cambian la historia misma. Por eso la herramienta los sugiere y solo los aplica cuando el autor lo pide.

## Los datos son abiertos

El equipo compartió su código, las 10 272 consignas de escritura, los 51 336 relatos escritos por IA y las respuestas de la lista de comprobación para cada relato en [github.com/jenna-russell/storyscope](https://github.com/jenna-russell/storyscope). Los relatos humanos no están incluidos, por los derechos de autor. Los autores señalan que usaron la colección de libros solo para investigación académica y que no apoyan su uso para entrenar modelos de IA ni para generar textos con fines comerciales.

## Lo que muestra el estudio

La ficción escrita por IA se diferencia de la humana en sus frases, y también en la historia que hay debajo. Los modelos de IA repiten las mismas decisiones: explicar el tema, mantener la trama en una sola vía, terminar con el cambio interior del protagonista y mostrar los sentimientos a través del cuerpo. Los relatos humanos abarcan una variedad mucho mayor, y más de ellos son inusuales. Como concluyen los autores, los modelos nuevos y las ediciones sencillas van borrando las pistas superficiales, mientras que cambiar estas decisiones narrativas "exige reescrituras estructurales importantes".

*Fuente: Jenna Russell, Rishanth Rajendhran, Chau Minh Pham, Mohit Iyyer y John Wieting. "StoryScope: Investigating idiosyncrasies in AI fiction". COLM 2026. [arXiv 2604.03136](https://arxiv.org/abs/2604.03136). El artículo está en inglés, y las citas de esta entrada son traducciones mías.*
