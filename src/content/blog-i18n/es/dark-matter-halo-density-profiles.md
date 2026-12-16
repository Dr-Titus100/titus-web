---
title: "Medir la forma de algo que no podemos ver: los halos de materia oscura"
description: "Para mi examen general del doctorado, revisé cómo describen los científicos las nubes invisibles de materia oscura que rodean a las galaxias, y probé si el aprendizaje automático podía hacer ese trabajo con barras de error honestas."
---

La mayor parte del universo es invisible para nosotros. Según el modelo estándar de la cosmología, alrededor del 68 % del universo es energía oscura, que acelera cada vez más la expansión del universo. Alrededor del 27 % es materia oscura, que forma aproximadamente el 85 % de toda la materia. La materia ordinaria, de la que están hechas las estrellas, los planetas y las personas, es solo un 5 % más o menos.

Nadie ha observado directamente la materia oscura. Sabemos que está ahí por su gravedad. Las estrellas de los bordes de las galaxias espirales giran demasiado deprisa como para que solo la materia visible las mantenga en su sitio. Las galaxias de los cúmulos se mueven tan rápido que se dispersarían sin una masa adicional que las mantuviera unidas.

La materia oscura se agrupa en enormes concentraciones llamadas halos. Las galaxias y los cúmulos de galaxias se forman y viven dentro de ellos. Lo denso que es un halo a distintas distancias de su centro se llama su perfil de densidad, y guarda pistas sobre qué es la materia oscura y cómo crecieron las estructuras cósmicas.

En noviembre de 2022, dentro del programa de doctorado en Computación de la Universidad Estatal de Boise, escribí sobre este tema un trabajo de síntesis para mi examen general. Un trabajo de síntesis revisa un campo, identifica sus problemas abiertos y propone caminos para avanzar. El mío se titulaba "Dark Matter Halo Density Profile Calibration" (Calibración del perfil de densidad de los halos de materia oscura).

## Cómo "vemos" un halo

Como no podemos ver los halos, los medimos de forma indirecta. El método más fiable usa la lente gravitacional débil. Un cúmulo con mucha masa curva la luz de las galaxias que tiene detrás y estira ligeramente sus formas, en torno a un 1 %. Midiendo ese estiramiento en muchas galaxias de fondo, los astrónomos pueden deducir cómo se reparte la masa en el cúmulo y en su halo.

Después, los científicos comparan esas mediciones con fórmulas que describen la densidad de un halo. Las más conocidas son el perfil NFW y el perfil de Einasto, además de uno más reciente y flexible llamado DK14. También las comparan con simulaciones por ordenador que siguen miles de millones de partículas de materia oscura mientras evoluciona el universo.

## Qué encontraron los estudios anteriores

Construí la revisión en torno a cuatro artículos clave y a la literatura más amplia. Destacaron algunos puntos.

**Las fórmulas estándar se quedan cortas.** Varios estudios encontraron que el perfil de Einasto se ajusta mejor que el NFW, pero los dos se ajustan mal en muchas condiciones. Un estudio encontró que ambos subestimaban la masa de los cúmulos. Una razón probable es que las partes interior y exterior de un halo dependen de cosas distintas. La parte interior depende de cómo se define el límite del halo, mientras que la exterior depende de lo rápido que el halo acumula materia nueva. Una sola fórmula sencilla no puede captar las dos cosas.

**Los halos tienen un borde descubierto hace poco.** Las simulaciones y, más recientemente, las observaciones han revelado un rasgo llamado radio de rebote (splashback radius). Marca el punto más lejano al que llega la materia en órbita antes de volver a caer, lo que lo convierte en un límite más físico para un halo que las definiciones anteriores. Los investigadores lo han encontrado tanto en datos de lentes como en recuentos de galaxias, y los dos métodos coinciden en su posición. Aun así, los científicos todavía no lo entienden del todo.

**Los distintos sondeos dan cifras distintas.** Los grandes sondeos del universo, como WMAP y Planck, discrepan en algunos valores cosmológicos básicos, y algunas de esas diferencias son demasiado grandes para ignorarlas. Las simulaciones construidas con valores distintos pueden dar perfiles de halo distintos.

## Los problemas abiertos que identifiqué

- **Los halos pequeños son difíciles de estudiar.** Las estimaciones de masa por lente están sesgadas para los halos de poca masa, las simulaciones no los resuelven bien y cuesta observarlos. Propuse combinar simulaciones pequeñas y muy detalladas con otras grandes y más gruesas.
- **Los subhalos reciben poca atención.** Los halos más pequeños dentro de uno mayor hacen que su perfil tenga irregularidades, y a menudo no está claro qué partículas pertenecen a qué halo.
- **La materia ordinaria puede importar más de lo que creemos.** El gas y las estrellas afectan claramente a los halos pequeños. Si también cambian la forma de los halos más grandes, habría que revisar los métodos que suponen que solo hay materia oscura.
- **Los errores de medición son difíciles de desenredar.** Propuse usar simulaciones para introducir errores conocidos en los datos y comprobar si los análisis los recuperan.
- **Las muestras son o pequeñas o desordenadas.** Las simulaciones detalladas con física del gas, y las observaciones seleccionadas por rayos X o por el efecto Sunyaev-Zeldovich, cubren desde unos cientos hasta unos 1.400 cúmulos. Las muestras seleccionadas en el óptico llegan a millones, pero sufren más problemas de medición.

## Probar el aprendizaje automático

La segunda parte del trabajo puso a prueba un enfoque nuevo. Entrené redes neuronales para predecir los perfiles de densidad de los halos directamente a partir de datos de simulación, con barras de error en cada predicción.

Los datos venían de la simulación Buzzard, un cielo sintético construido para el Dark Energy Survey. Después de limpiarlos y equilibrarlos, contenían 630.458 halos, cada uno con densidades a 18 distancias de su centro, unos 11,3 millones de datos en total. Entrené con el 80 % y probé con el 20 % restante, unos 2,2 millones de datos.

Usé dos métodos que permiten a una red neuronal decir cuánta confianza tiene:

- **Monte Carlo dropout:** una sola red que apaga al azar algunas de sus neuronas cada vez que hace una predicción. Ejecutarla muchas veces da un abanico de respuestas, y ese abanico se convierte en la barra de error.
- **Conjuntos profundos (deep ensembles):** muchas copias de la misma red, cada una entrenada desde un punto de partida aleatorio distinto. Su desacuerdo se convierte en la barra de error.

Los resultados:

- La mayoría de las barras de error de los dos métodos contenían los valores reales, y una prueba de chi cuadrado mostró que las barras de error eran realistas.
- Los conjuntos profundos dieron el mejor ajuste (el R cuadrado ajustado más alto), pero tardaron más en entrenarse.
- Los dos modelos de aprendizaje automático superaron a las fórmulas NFW, de Einasto y DK14, medidos por el error cuadrático medio. Entre las fórmulas, DK14 fue la mejor.

Hasta donde yo sabía entonces, era el primer uso del aprendizaje profundo para predecir perfiles de densidad de halos de materia oscura. Compartí el código y los cuadernos en un repositorio público de GitHub.

## Por qué importa

Los nuevos telescopios dan a los astrónomos muchos más datos que nunca. Cuando escribí el trabajo, el telescopio espacial James Webb acababa de lanzarse, y el Observatorio Vera C. Rubin en Chile y el telescopio espacial Nancy Grace Roman de la NASA estaban en camino. Convertir esos datos en respuestas sobre la materia oscura exige modelos de halos precisos y honestos sobre su incertidumbre. Esta revisión marcó la dirección de mi tesis doctoral, que después estudió una fuente importante de sesgo al pesar cúmulos de galaxias.

## Fuentes

- Nde, T. N. (2022). *Dark Matter Halo Density Profile Calibration.* Ph.D. comprehensive exam synthesis paper, Computing Ph.D. program, Boise State University.
- Diemer, B. and Kravtsov, A. V. (2014). Dependence of the outer density profiles of halos on their mass accretion rate. *The Astrophysical Journal*, 789, 1.
- Shin, T. et al. (2021). The mass and galaxy distribution around SZ-selected clusters. *Monthly Notices of the Royal Astronomical Society*, 507, 5758.
- Diemer, B. (2022). A dynamics-based density profile for dark haloes. I. Algorithm and basic results. *Monthly Notices of the Royal Astronomical Society*, 513, 573.
- Henson, M. A. et al. (2017). The impact of baryons on massive galaxy clusters: halo structure and cluster mass estimates. *Monthly Notices of the Royal Astronomical Society*, 465, 3361.
