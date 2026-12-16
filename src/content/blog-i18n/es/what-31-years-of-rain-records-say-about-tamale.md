---
title: "Lo que dicen 31 años de registros de lluvia sobre Tamale"
description: "Mi tesis de grado usó la estadística para describir cuánta lluvia cae en Tamale, en Ghana, si está cambiando y qué podrían traer los próximos años."
---

En 2018 terminé un grado en Ciencias Actuariales en la University for Development Studies de Ghana. Mi proyecto de último curso, dirigido por el Dr. Ernest Zamanah en el Departamento de Estadística, hacía una pregunta sencilla sobre mi entorno. ¿Cuánta lluvia recibe Tamale y se puede predecir?

Esta entrada explica lo que hice y lo que encontré, con palabras sencillas. El título completo de la tesis es "Gamma distribution modelling and time series analysis and forecasting on rainfall in Tamale Metropolitan Assembly".

## Por qué la lluvia importa tanto en Tamale

Tamale es la capital de la Región Norte de Ghana. La metrópoli ocupa unos 647 kilómetros cuadrados, y gran parte de su tierra rural está cultivada. La mayoría de los agricultores del norte dependen de la lluvia para regar sus cultivos, con poco o ningún regadío. Una estación de lluvias tardía o débil puede significar una mala cosecha.

La lluvia también llena las fuentes de agua de la ciudad. El área metropolitana de Tamale tiene pocos ríos permanentes. Sus arroyos menguan en la estación seca, y la gente depende de charcas excavadas, presas y pozos, que necesitan la lluvia para volver a llenarse. Los aguaceros fuertes también pueden inundar partes de la ciudad.

Así que una buena previsión de la lluvia es útil para los agricultores, para quienes planifican el agua y para la oficina meteorológica local.

## Los datos

Trabajé con los totales mensuales de lluvia de la oficina meteorológica de Tamale, de enero de 1987 a diciembre de 2017. Son 31 años, o 372 meses. Tres meses no tenían registro. Rellené esos tres huecos con un método habitual llamado maximización de la esperanza, que estima un valor ausente a partir del patrón del resto de los datos. Tres huecos entre 372 son menos del 1 % del registro.

El norte de Ghana tiene una sola estación de lluvias al año. En mis datos, todos los meses de marzo a octubre tuvieron al menos algo de lluvia en cada uno de los 31 años. A esos los llamé meses húmedos. De noviembre a febrero estaban los meses secos, en los que muchos años no se registró nada de lluvia.

## Cuánta lluvia cae en un mes húmedo

En el conjunto de los meses húmedos, la media fue de unos 132 mm de lluvia. La mediana fue de unos 122 mm, lo que significa que la mitad de los meses húmedos recibió menos y la otra mitad más. El mes más lluvioso del registro tuvo 495,8 mm.

Las cifras estaban descompensadas (es decir, la distribución era desigual). La mayoría de los meses húmedos caía en un rango moderado, y unos pocos eran mucho más lluviosos que el resto. Un mes típico se alejaba de la media en unos 85 mm. Tres pruebas distintas confirmaron que los datos no seguían la conocida curva de campana (es decir, no eran simétricos ni tenían una distribución normal).

## Una forma mejor para la lluvia: la distribución gamma

Los estadísticos suelen describir la lluvia con una curva llamada distribución gamma. Se adapta a cantidades que no pueden bajar de cero y que tienen una cola larga en el lado alto. Eso encaja bien con la distribución de la lluvia en la metrópoli de Tamale.

Ajusté una curva gamma a los totales de los meses húmedos. Sus dos parámetros salieron con una forma de 1,78 y una escala de 73,87. Si se multiplican, dan unos 131,5 mm, que coincide con la media observada.

Después comprobé el ajuste con tres pruebas de bondad de ajuste (chi cuadrado, Kolmogórov-Smirnov y Anderson-Darling). Cada una compara la curva con los datos reales y se pregunta si la diferencia entre ambos es mayor de la que produciría el azar. Las tres aceptaron la curva gamma con el nivel de confianza habitual del 95 %. Dicho de forma sencilla, la curva gamma describe la lluvia de los meses húmedos de Tamale lo bastante bien como para usarla en el cálculo de probabilidades de lluvia.

En la práctica, esta curva permite asociar una probabilidad a una cantidad de lluvia. Por ejemplo, se puede preguntar con qué frecuencia un mes húmedo en Tamale recibe más de 200 mm.

## ¿Se está volviendo Tamale más seca?

Busqué una tendencia a largo plazo de varias maneras.

Primero ajusté unas cuantas líneas de tendencia sencillas a los 31 años de datos mensuales. El mejor ajuste fue una curva suave que subía un poco en los primeros años y bajaba después.

Luego hice pruebas formales de tendencia, que se preguntan si un patrón es lo bastante fuerte como para descartar el azar. La prueba de Mann-Kendall, una opción habitual con datos climáticos, dio un valor p de 0,967. Dicho de forma sencilla, una bajada tan pequeña aparecería por azar casi siempre aunque nada estuviera cambiando. Una versión de la prueba que tiene en cuenta las estaciones dio la misma respuesta (p = 0,966). Otras dos pruebas más sencillas tampoco hallaron una tendencia clara.

Así que la ligera bajada de la curva ajustada no es estadísticamente significativa. Entre 1987 y 2017, los registros no dieron pruebas sólidas de que la lluvia de Tamale estuviera subiendo o bajando. Eso coincide con un estudio anterior sobre el norte de Ghana (Amankwa, 2014), que usó la misma prueba de Mann-Kendall con 50 años de datos y tampoco encontró una tendencia significativa en la lluvia.

Aun sin tendencia, el suministro de agua de la ciudad depende mucho de la lluvia. En la tesis recomendé que los vecinos y los planificadores siguieran desarrollando otras fuentes de agua como protección.

## Previsión para los tres años siguientes

La lluvia en Tamale sigue un ciclo anual muy marcado, así que usé un método de previsión pensado para estaciones que se repiten. Se llama modelo ARIMA estacional, o SARIMA. Predice cada mes a partir de dos cosas: los meses inmediatamente anteriores y el mismo mes en años anteriores.

Comparé 12 versiones candidatas del modelo. La ganadora, que se escribe SARIMA(4,0,4)(3,1,3)[12], tuvo la mejor puntuación en el criterio de información de Akaike, una medida habitual que premia a un modelo por ajustarse bien y lo penaliza por ser demasiado complicado. Después comprobé sus errores residuales. No mostraban ningún patrón restante a lo largo del tiempo, que es lo que queremos ver si el modelo se ajusta bien a los datos.

El modelo predijo la lluvia de cada mes de 2018, 2019 y 2020. En 2018 situó agosto y septiembre en unos 187 mm cada uno. En 2019 septiembre salió el más alto, con 214,7 mm, y agosto con 176,2 mm. En 2020 septiembre volvió a encabezar con 209,8 mm, seguido de agosto con 191,5 mm y julio con 179,4 mm.

Cada año, julio, agosto y septiembre salieron como los meses más lluviosos. Las previsiones para diciembre y enero fueron cero o casi cero en todos los años.

La curva gamma ayuda a situar estas cifras. Según la curva ajustada, un septiembre con 214,7 mm, la previsión para 2019, sería más lluvioso que alrededor del 83 % de los meses húmedos de Tamale. La previsión de agosto de 2018, de 186,8 mm, superaría a alrededor del 77 %. Así que el modelo esperaba un final de la estación de lluvias abundante, aunque no extremo.

Esos tres años ya han pasado. Hice estas previsiones en 2018 y todavía no las he comparado con la lluvia que cayó de verdad. Esa comprobación sería la auténtica prueba del modelo.

## Lo que el estudio no podía hacer

La curva gamma no admite un mes sin lluvia. Por eso la ajusté solo a los meses húmedos, y otra distribución podría cubrir el año entero.

Las previsiones usaban solo la lluvia pasada. La humedad, la temperatura y los patrones climáticos más amplios también influyen en la estación de lluvias, y el modelo no sabía nada de ellos.

Mi regla para definir un mes húmedo era sencilla: consideraba húmedo un mes si recibía al menos algo de lluvia en cada uno de los 31 años. Marzo, por ejemplo, nunca fue del todo seco, así que contaba como húmedo. Esto importaba porque la curva gamma no admite un mes sin lluvia. Quedarme solo con los meses que siempre tuvieron algo de lluvia dio a la curva datos con los que podía trabajar. Otros estudios ponen el listón más alto, por ejemplo al menos 102 mm en un mes.

Los datos procedían además de una sola estación. Describen Tamale y puede que no valgan para el resto del norte.

## Lo que recomendé

Al final de la tesis recomendé varios pasos siguientes:

- Usar el modelo SARIMA para planificar en función de la lluvia en Tamale y reajustarlo a medida que lleguen datos nuevos, para que siga siendo exacto.
- Crear modelos que incluyan otros factores climáticos, como la humedad y la temperatura.
- Usar cadenas de Márkov, un método que modela el paso entre periodos húmedos y secos, para definir con más cuidado los meses húmedos y secos.
- Probar el modelo gamma en otras partes de Ghana, para ver lo bien que se ajusta en otros lugares.
- Comparar SARIMA con otras herramientas de previsión, como las series de Fourier y las redes neuronales.
- Probar otras distribuciones de probabilidad que admitan meses sin lluvia.

## Fuentes

- Nde, T. N. (2018). *Gamma distribution modelling and time series analysis and forecasting on rainfall in Tamale Metropolitan Assembly.* BSc thesis, Department of Statistics, University for Development Studies, Ghana.
- Datos de lluvia: totales mensuales de la oficina meteorológica de Tamale, de 1987 a 2017.
- Amankwa, E. (2014). *Rising temperature and declining rainfall -- A threat to water security in Northern Region of Ghana.* British Journal of Applied Science & Technology, 4(34), 4721–4730.
