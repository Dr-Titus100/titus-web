---
title: "Los ritmos ocultos de 51 años de clima en Tamale"
description: "Para un curso de métodos de investigación durante mi máster, usé cuatro herramientas estadísticas para buscar patrones en la lluvia y la temperatura de Tamale entre 1960 y 2010."
---

En febrero de 2020, durante mi máster en el African Institute for Mathematical Sciences (AIMS) de Kigali, en Ruanda, terminé un proyecto para el curso de Métodos de Investigación. Elegí Tamale, la capital de la Región Norte de Ghana y la ciudad que también estudió mi trabajo de fin de grado. Tamale tiene una sola estación de lluvias al año, y la mayoría de sus agricultores dependen de ella.

Los datos venían de la Climatic Research Unit (CRU) de la Universidad de East Anglia, que publica registros climáticos mensuales en una cuadrícula que cubre las tierras emergidas del mundo. Usé los registros de Tamale de enero de 1960 a diciembre de 2010 e hice todo el análisis en R. En estos datos, septiembre fue el mes más lluvioso, con una media de 221,0 mm de lluvia.

El proyecto tenía cuatro partes. Cada una hacía una pregunta distinta a los mismos datos.

## 1. ¿Qué medidas del clima se mueven juntas?

El análisis de conglomerados agrupa las cosas parecidas. Lo usé con nueve medidas climáticas de septiembre, entre ellas la lluvia, el número de días de lluvia, la nubosidad, las temperaturas media, mínima y máxima, la amplitud térmica diaria, el vapor de agua y la evapotranspiración potencial (cuánta agua podría sacar el aire del suelo y de las plantas).

Probé tres métodos de agrupación habituales, llamados enlace simple, enlace promedio y método de Ward. Los dos primeros dieron la misma respuesta, con dos grupos:

- **Grupo húmedo:** lluvia, días de lluvia y nubosidad
- **Grupo cálido:** todas las medidas de temperatura, el vapor de agua y la evapotranspiración

Los dos grupos tienen sentido físico. Más nubes traen más lluvia y más días de lluvia, y en el aire la temperatura, la humedad y la evaporación se impulsan unas a otras. El método de Ward mantuvo el grupo húmedo, pero partió en dos el grupo cálido. Puso la evapotranspiración con la amplitud térmica diaria, lo que también tiene sentido, porque una diferencia mayor entre las temperaturas del día y de la noche hace que el aire tenga más sed de humedad.

## 2. ¿Qué años fueron inusuales?

También agrupé los años según lo parecidos que fueron sus septiembres. Aquí los tres métodos discreparon de una forma útil. El enlace simple marca enseguida los casos raros, y señaló septiembre de 1989 como un valor atípico en todos los niveles. El enlace promedio señaló en cambio 1975. El método de Ward no señaló ningún valor atípico. Cada método está construido de una forma distinta, y eso cambia la facilidad con que detecta un año inusual.

## 3. ¿Qué procesos ocultos mueven el clima?

El análisis de componentes principales (ACP) toma muchas medidas relacionadas y encuentra unos pocos patrones de fondo que explican la mayor parte de la variación. Me puse como meta conservar suficientes patrones para explicar al menos el 80 % de la variación. Los tres primeros componentes principales lo lograron, y entre los tres explicaron el 84 % (46 %, 23 % y 16 %).

Cada patrón tenía un significado físico claro:

- **Patrón 1, el calor:** cuando es fuerte, suben las temperaturas, el vapor de agua y la evapotranspiración.
- **Patrón 2, la lluvia:** cuando es fuerte, suben la lluvia y los días de lluvia, y se reduce la diferencia entre las temperaturas del día y de la noche. El suelo mojado mantiene las noches más cálidas y los días más frescos.
- **Patrón 3, las nubes:** cuando es fuerte, sube la nubosidad y baja la evapotranspiración, porque el aire que ya está lleno de humedad forma nubes y absorbe menos agua.

Estos patrones coincidían con los grupos del análisis de conglomerados. El patrón 2 alcanzó su máximo en septiembre de 1989, lo que ayuda a explicar por qué el enlace simple seguía destacando ese año. También probé a rotar los patrones, un paso habitual que reparte la variación explicada de forma más equilibrada. La parte del primer patrón bajó unos 8 puntos, pero las mismas medidas siguieron ligadas a los mismos patrones, así que la interpretación se mantuvo.

## 4. ¿Qué ciclos recorren los datos?

Para la última parte usé todos los meses, y no solo septiembre, y estudié la lluvia y la temperatura como series temporales.

**Sin una tendencia clara a largo plazo.** Una línea recta ajustada a 51 años de lluvia y temperatura salió casi plana. Lo juzgué solo a ojo, sin una prueba formal de tendencia, así que es una comprobación aproximada.

**Un ritmo anual muy marcado.** Cada mes estaba muy relacionado con el mismo mes de uno y dos años antes, que es como se ve un clima estacional en los números.

**La lluvia enfría el mes en que cae.** En el mismo mes, la lluvia y la temperatura se movieron en sentidos opuestos (una correlación de −0,49). Las dos series también tenían una correlación cruzada fuerte con desfases de unos cinco y siete meses (es decir, al desplazar una serie esos meses respecto a la otra). Lo interpreté como una señal de cuánto dura cada estación. Tamale pasa de la estación seca a la lluviosa en unos siete meses, y de la lluviosa a la seca en unos cinco.

**Un ciclo principal y dos más pequeños.** El análisis espectral descompone una serie en los ciclos regulares que contiene. Tanto la lluvia como la temperatura tenían un ciclo dominante de 12 meses, además de ciclos más pequeños de seis y de cuatro meses. Una media móvil de seis meses suavizó los ciclos pequeños y dejó solo el anual. El ciclo de seis meses era más fuerte en la temperatura que en la lluvia.

**El ciclo anual nunca se apagó.** El análisis de ondículas muestra cómo cambian los ciclos con el tiempo. Confirmó que el ciclo anual siguió activo todos los años de 1960 a 2010. Comparé dos tipos de ondícula, Morlet y Paul. La ondícula de Paul reaccionó mucho más a las perturbaciones cortas.

**La lluvia va delante y la temperatura la sigue.** Un gráfico de coherencia de ondículas mostró la lluvia y la temperatura en fase opuesta en el ciclo de uno a dos años, con la lluvia en parte por delante. Eso encaja con lo que vive la gente en Tamale. Los meses de lluvia traen un tiempo más fresco, y los meses secos del harmatán traen calor.

## Qué saqué de todo ello

Los cuatro métodos contaron una historia coherente. El clima de Tamale se rige por un ciclo anual fuerte y estable en el que la lluvia y el calor se turnan. El proyecto también fue una buena lección de método. Herramientas distintas pueden discrepar en los detalles, como qué año cuenta como inusual, y las razones del desacuerdo suelen ser informativas.

El proyecto tiene límites. Los datos de la CRU salen de un modelo en cuadrícula construido a partir de registros de estaciones, así que suavizan el detalle local. El análisis de conglomerados y el ACP usaron solo septiembre. Y la comprobación de la tendencia fue visual. Mi trabajo de fin de grado estudió la lluvia de Tamale con pruebas formales de tendencia y datos de estaciones, y también está [contado en este blog, en inglés](../../../blog/what-31-years-of-rain-records-say-about-tamale/).

## Fuentes

- Nde, T. N. (2020). *Research Methods, Assignment RM2: Cluster analysis, principal component analysis and time series analysis of climate data for Tamale, Ghana.* Course project, African Institute for Mathematical Sciences, Rwanda.
- Climatic Research Unit, University of East Anglia: [CRU TS 4.03 gridded climate data](https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.03/), accessed January 20, 2020.
