---
title: "Enseñar supercomputación a estudiantes en África: lo que nos enseñó un pequeño piloto"
description: "En un artículo publicado en noviembre de 2026, mis coautores y yo contamos cómo fue un programa en línea y gratuito que formó a estudiantes africanos en computación de alto rendimiento y les dio proyectos reales en los que trabajar."
---

La computación de alto rendimiento, o HPC por sus siglas en inglés, consiste en usar muchos procesadores a la vez para resolver problemas demasiado grandes para un ordenador corriente. Las previsiones del tiempo, el diseño de fármacos, los modelos del clima y el entrenamiento de los grandes sistemas de IA dependen de ella. Los investigadores que saben usar la HPC pueden hacerse preguntas más grandes.

Muchos estudiantes en África nunca tienen esa oportunidad. Sus universidades a menudo no tienen un supercomputador, ofrecen pocos cursos de computación paralela y tienen pocos mentores que usen estas herramientas. Queríamos comprobar si un programa en línea, corto y gratuito, podía ayudar a cerrar esa brecha, y qué obstáculos aparecerían.

El artículo, "Introducing HPC-Enabled Computational Research Training in Africa: A Pilot Study" (Formación en investigación computacional con HPC en África: un estudio piloto), se publicó en el *Journal of Computational Science Education* (volumen 17, número 2) en noviembre de 2026. Lo escribí con James Afful, Onyeka Onyenemezu, Brian Kyanjo, Benjamin Atribawuni Asaaga y Joseph Oppong Akowuah. Cuenta la primera edición del Center for Computational Research and Education (CCRE), un programa que introduce a estudiantes e investigadores jóvenes de África en la investigación computacional.

## Cómo funcionó el programa

Anunciamos el programa durante más de dos meses en LinkedIn, WhatsApp e Instagram. Se presentaron 24 personas, y elegimos a 12 para un curso preparatorio obligatorio de cuatro módulos en Google Classroom. Seis completaron los cuatro módulos y pasaron a la fase principal. Allí asistieron a sesiones de formación sobre Linux, computación remota, planificación de trabajos, scripts y control de versiones, y después trabajaron en equipos con mentores en proyectos que se ejecutaban en hardware HPC real. Lo completaban unas horas de consulta, charlas de investigadores invitados y una presentación final.

Encuestamos a los participantes antes del programa (seis respuestas) y después (cinco respuestas).

## De dónde partían los estudiantes

La encuesta previa mostró lo grande que era la brecha:

- Cinco de los seis no tenían ningún acceso a recursos de HPC.
- Tres no habían recibido nunca formación en HPC.
- Ninguno había hecho un curso completo sobre el tema.

Sus objetivos eran claros y compartidos. Los seis querían habilidades de HPC, una comunidad de compañeros, experiencia escribiendo software en equipo y métodos para sus propios campos de investigación. Cinco querían reforzar su currículum para un posgrado.

## Qué se interponía en su camino, antes y después

Preguntamos por los obstáculos en las dos encuestas. Esto es cuántos estudiantes nombraron cada uno:

| Obstáculo | Antes (de 6) | Después (de 5) |
| --- | --- | --- |
| Sin acceso a hardware HPC | 5 | 5 |
| Sin mentores | 6 | 5 |
| Coste | 5 | 5 |
| Sin un plan de estudios adecuado | 4 | 1 |
| Sin compañeros con quienes aprender | 4 | 3 |
| Mala conexión a internet | 1 | 1 |

El único obstáculo que el programa redujo claramente fue el plan de estudios. Antes, cuatro de seis decían no tener nada adecuado con qué aprender. Después, solo uno de cinco. El programa les dio materiales y una estructura.

Los demás obstáculos apenas se movieron, y tiene sentido. Unas semanas de formación no pueden dar a un estudiante un supercomputador, pagar el tiempo de cálculo ni poner a un mentor en su universidad. Son problemas de infraestructura y de financiación, y la formación sola no puede resolverlos.

## Qué opinaron los estudiantes

Los estudiantes dieron al programa una media de 4,2 sobre 5. Cuatro le pusieron un 4 y uno un 5. Los cinco dijeron que lo recomendarían. Dos de los cinco señalaron el proyecto en equipo con hardware HPC real como lo más útil. Tres de los cinco dijeron que los problemas de internet les hicieron perderse algunas sesiones o contenidos, aunque solo uno citó internet como obstáculo. Nadie dijo que la conexión le impidiera participar.

También les preguntamos qué pensaban hacer después:

- Cinco pensaban solicitar un posgrado.
- Cinco pensaban presentarse a otros programas de HPC.
- Cuatro pensaban usar métodos de HPC en su investigación o sus estudios actuales.
- Cuatro pensaban compartir lo aprendido con otras personas.
- Dos pensaban ayudar a crear capacidad de cálculo en sus propias instituciones.
- Uno pensaba buscar un puesto en computación para la investigación o en ciencia de datos.

## Qué construyeron los estudiantes

Los dos proyectos en equipo muestran lo que pueden hacer los estudiantes cuando tienen acceso y orientación.

**Un modelo de reactor más rápido.** Un equipo construyó un modelo de aprendizaje automático que predice el comportamiento térmico y de fluidos de un reactor de investigación de 10 megavatios que se usa para probar materiales. Las simulaciones completas de este tipo son lentas. El equipo usó HPC para generar 1.000 ejecuciones de PLTEMP/ANL versión 4.3, un código estándar para reactores, y entrenó tres tipos de modelos para reproducir los resultados: bosque aleatorio, gradient boosting y una red neuronal. Gradient boosting dio las mejores predicciones. Lo convirtieron en una herramienta web sencilla con Streamlit, para que un usuario obtenga una respuesta en segundos en lugar de ejecutar la simulación completa.

**Un clasificador de tumores cerebrales.** El otro equipo entrenó tres redes de reconocimiento de imágenes (EfficientNetB3, VGG16 y DenseNet121) con resonancias magnéticas del cerebro y las combinó para que votaran cada predicción. Usaron un método llamado Grad-CAM para resaltar qué partes de cada imagen pesaban en la decisión, de modo que un médico pudiera comprobar si el modelo miraba en lugares sensatos. También lo publicaron como aplicación web.

## Los límites de un piloto

Fue un piloto pequeño, y tuvimos cuidado de no sacar demasiadas conclusiones:

- Solo terminaron seis estudiantes, y solo cinco respondieron a la encuesta final.
- Las dos encuestas no estaban vinculadas a cada estudiante, así que no pudimos seguir cómo cambió cada persona.
- Todo fue autodeclarado. No evaluamos las habilidades antes y después.

Así que estos resultados describen la experiencia de un grupo pequeño. Sugieren qué funciona, pero no lo demuestran.

## Qué recomendamos

A partir del piloto, propusimos cinco cambios para futuros programas:

1. Dar a cada estudiante un identificador anónimo, para poder emparejar persona a persona las encuestas de antes y de después.
2. Seguir cómo usa cada estudiante cada módulo, para ver dónde se atasca o abandona.
3. Ofrecer versiones del material que necesiten poco ancho de banda, como sesiones grabadas y diapositivas descargables, para los estudiantes con mala conexión.
4. Invitar a antiguos participantes a volver como mentores de los nuevos grupos, lo que ataca la falta de mentores y crea comunidad.
5. Colaborar con universidades, laboratorios nacionales, centros de HPC y programas de créditos en la nube para dar a los estudiantes tiempo de cálculo en hardware real.

En términos más amplios, sostuvimos que desarrollar habilidades de HPC en África depende de cuatro cosas que funcionen juntas. Los estudiantes necesitan **acceso** a recursos de cálculo reales, **preparación** mediante un plan de estudios adecuado, **práctica con mentores** en problemas reales y **continuidad** mediante mentores antiguos alumnos, alianzas con instituciones y acceso al cálculo a largo plazo. Nuestro piloto mostró avances en la preparación y en la práctica con mentores. El acceso y la continuidad exigirán alianzas que van más allá de lo que puede hacer solo un programa de voluntarios.

## Fuentes

- Afful, J., Nyarko Nde, T., Onyenemezu, O., Kyanjo, B., Asaaga, B. A. and Akowuah, J. O. (2026). Introducing HPC-Enabled Computational Research Training in Africa: A Pilot Study. *Journal of Computational Science Education*, 17(2). [https://doi.org/10.22369/issn.2153-4136/17/2/3](https://doi.org/10.22369/issn.2153-4136/17/2/3)
