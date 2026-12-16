---
title: "Cuando el \"mejor\" modelo de IA dura solo unas semanas"
description: "La rápida rotación de los modelos de IA punteros entusiasma a los usuarios y agota a quien intenta construir sistemas fiables."
---

La mayoría de las tecnologías tienen un periodo útil de estabilidad. Una empresa compra un programa, forma a su personal y espera que la inversión dure años. La IA sigue otro ritmo. Aparecen modelos nuevos sin parar, los precios cambian y el líder de ayer puede volverse pronto más lento, más caro o más débil que un rival nuevo.

Vercel, una empresa cuyo AI Gateway mueve más de 100 billones de tokens al mes entre aplicaciones y laboratorios de IA, puso cifras a esto en noviembre de 2026. En la mediana, llegaba una versión nueva de un modelo cada 61 días. Un modelo típico alcanzaba su pico de uso en el mes siguiente a su lanzamiento, y un mes después de ese pico, tres de cada cuatro equipos que lo usaban se habían pasado a otro. En octubre de 2026, más de la mitad de las peticiones a modelos de lenguaje del servicio fueron a modelos con menos de 60 días. Antes de septiembre, esos modelos nuevos nunca habían atendido más del 30 % de las peticiones. En octubre atendían más de la mitad.

Vercel describió el resultado como una "vida media" de unas seis semanas. La cifra describe la rapidez con la que los desarrolladores llevan su tráfico a opciones más nuevas. El modelo anterior sigue funcionando. Los modelos antiguos tampoco desaparecen. Siete de cada diez equipos que usan al menos 10 millones de tokens al mes seguían usando un modelo con diez meses o más, aunque en un equipo típico ese modelo se ocupaba de menos del 3 % del trabajo.

## Por qué el cambio es tan rápido

Los modelos de IA son distintos entre sí. Uno puede destacar en programación, otro en leer imágenes y otro en dar respuestas rápidas y baratas. Un lanzamiento nuevo puede ofrecer mejores resultados a menor precio, y entonces el cambio merece el esfuerzo.

Los desarrolladores también pueden poner una capa de enrutamiento entre su aplicación y varios modelos. Pueden enviar las peticiones sencillas a un modelo barato y las difíciles a un modelo de frontera, lo que facilita aún más el cambio. Vercel halló que el 1 % de los equipos que más gastaban usaba una mediana de 29 modelos distintos.

## Los costes ocultos de actualizar sin parar

Cambiar de modelo es más arriesgado que instalar una actualización rutinaria. El sistema nuevo puede interpretar las instrucciones de otra manera, rechazar otras peticiones o dar formato a sus respuestas de un modo inesperado. Un flujo de trabajo automático que ayer funcionaba bien puede fallar en silencio tras un cambio.

Por eso las organizaciones tienen que probar los modelos con sus propias tareas reales. Una empresa de atención al cliente debería medir la exactitud de los datos y el tono. Un hospital necesita validación clínica y protección de la privacidad. Un banco debe comprobar la seguridad, la equidad y el cumplimiento de la normativa. Una clasificación pública no puede responder a esas preguntas.

El cambio constante dificulta además la rendición de cuentas. Si alguien impugna una decisión seis meses después, la organización necesita saber qué versión del modelo la produjo, qué instrucciones recibió y qué información podía ver.

## Construir pensando en el cambio

Perseguir cada lanzamiento es una mala estrategia. Una mejor es planificar un cambio controlado: mantener modulares las conexiones con los modelos, tener un conjunto de tareas de prueba realistas, registrar qué versión hizo qué y probar un modelo nuevo antes de pasarle trabajo delicado.

Los consumidores pueden seguir una regla más sencilla. Elegir la herramienta que hace bien y de forma fiable el trabajo que necesitan. El modelo más nuevo no es automáticamente el mejor, y una demostración de lanzamiento espectacular dice poco de cómo funciona una herramienta en el día a día.

La corta vida útil de los modelos de IA refleja una industria joven y competitiva. También sugiere que la ventaja duradera puede ser de las personas y organizaciones capaces de probar, combinar y sustituir modelos sin perder el control de su trabajo.

## Para leer más

- [Vercel: AI Gateway Production Index, November 2026](https://vercel.com/blog/ai-gateway-production-index-november-2026)
- [TechRadar: Vercel data points to a six-week model half-life](https://www.techradar.com/pro/teams-are-moving-to-new-models-almost-as-fast-as-labs-release-them-vercel-data-reveals-ai-models-now-have-a-half-life-of-just-six-weeks-with-most-most-ai-traffic-running-on-models-less-than-two-months-old)
- [McKinsey: The state of AI in 2026](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai)

Las fuentes de arriba están en inglés.
