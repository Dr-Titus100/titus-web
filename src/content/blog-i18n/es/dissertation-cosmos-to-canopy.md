---
title: "Del cosmos a la vegetación: lo que encontró mi tesis doctoral"
description: "Mi tesis abarcó tres proyectos a escalas muy distintas, de los cúmulos de galaxias a los arbustos del desierto y la nieve de montaña. Los une una sola pregunta: ¿hasta qué punto podemos fiarnos de lo que dicen los datos? Esta entrada explica mi tesis doctoral a grandes rasgos, así que deja fuera todos los detalles técnicos."
---

En diciembre de 2025 defendí mi tesis doctoral en Computación en la Universidad Estatal de Boise, y recibí el título en mayo de 2026. La profesora Nancy Glenn presidió mi comité, del que formaron parte el profesor Alejandro Flores y la profesora Jodi Mead. La tesis se titula "From the Cosmos to the Canopy: Quantifying Uncertainty Across Cosmological and Environmental Systems" (Del cosmos a la vegetación: cuantificar la incertidumbre en sistemas cosmológicos y ambientales).

A primera vista, los tres proyectos no tienen relación. Uno pesa cúmulos de galaxias. Otro mide la altura de las plantas desde el espacio. Otro cartografía cuánta luz solar refleja la nieve. Los tres combinan datos de varias fuentes, usan modelos informáticos o aprendizaje automático y se centran en la incertidumbre, es decir, en cuánto puede desviarse una respuesta y por qué. Sin eso, cuesta fiarse de un resultado.

## Proyecto 1: cúmulos de galaxias que parecen más pesados de lo que son

Los cúmulos de galaxias son los objetos más grandes que se mantienen unidos por la gravedad. Los astrónomos los cuentan para saber de qué está hecho el universo, pero eso solo funciona si conocen la masa de cada cúmulo.

Los sondeos encuentran los cúmulos contando sus galaxias y después estiman la masa con la lente gravitacional débil, la ligera curvatura de la luz de las galaxias que están detrás del cúmulo. Con dos simulaciones por ordenador del universo, mostré que las galaxias alineadas en la línea de visión inflan a la vez el recuento de galaxias y la señal de lente. Como resultado, las masas salen entre un 20 y un 50 % demasiado altas, y hasta un 80 % a escalas grandes. Eso la convierte en la mayor fuente de error conocida al pesar cúmulos encontrados por sus galaxias.

La tesis añade un resultado más. Otros dos errores conocidos, llamados descentrado (elegir mal el centro de un cúmulo) y dilución (galaxias del cúmulo que diluyen la señal de lente), se comportan como un cúmulo menos concentrado hacia su centro. En la práctica, esto significa que las estimaciones de la concentración de los cúmulos tenderán a salir demasiado bajas.

Este proyecto se publicó en *Physical Review D* en 2026 y tiene [su propia entrada en este blog](../galaxy-cluster-mass-selection-bias/) con todos los detalles.

## Proyecto 2: medir la artemisa desde el espacio

Las tierras secas cubren alrededor del 40 % de la superficie terrestre y almacenan mucho carbono. Sus plantas son bajas y dispersas, y el terreno suele ser empinado, lo que hace muy difícil medir la altura de la vegetación desde el espacio.

Estudié la cuenca experimental de Reynolds Creek, en el suroeste de Idaho, con dos instrumentos láser de la NASA en órbita:

- **GEDI** (Global Ecosystem Dynamics Investigation), en la Estación Espacial Internacional, que mide el suelo en círculos de unos 25 m de diámetro
- **ICESat-2** (Ice, Cloud, and land Elevation Satellite-2), que registra fotones sueltos a lo largo de trazas que su producto de tierra y vegetación agrupa en segmentos de 100 m

Comparé los dos con lidar aerotransportado, escaneos láser desde aviones que cartografían el suelo con un detalle de 1 m.

**Los instrumentos coinciden en la altura.** Después de poner los tres conjuntos de datos en el mismo sistema de referencia, las pruebas estadísticas en Reynolds Creek y en un segundo lugar cerca de Twin Falls no encontraron diferencias significativas en la altitud del suelo entre las mediciones desde el espacio y desde el avión. Donde GEDI e ICESat-2 coincidían en lugar y tiempo (a menos de 25 m y de 120 días), sus altitudes encajaban casi una a una.

**Los instrumentos espaciales no cubren bien las pendientes.** Las huellas de GEDI se reparten por la cuenca de forma más uniforme que las trazas de ICESat-2. Aun así, ninguno de los dos captó toda la gama de pendientes de esta cuenca accidentada.

**El aprendizaje automático predice bien la altura de las plantas.** Probé cuatro métodos de aprendizaje automático que también estiman su propia incertidumbre: bosque aleatorio, Monte Carlo dropout, conjuntos profundos y AutoDEUQ. Los cuatro predijeron de cerca las medidas de la vegetación, con correlaciones por encima de 0,9. Los conjuntos profundos fueron los mejores, con errores típicos de unos 0,6 a 0,8 m y un R cuadrado de alrededor de 0,88. Monte Carlo dropout dio los rangos de incertidumbre más amplios y prudentes. AutoDEUQ fue menos preciso, pero dio las estimaciones de incertidumbre que más respondían a las condiciones locales.

**Cuanto más empinado el terreno, mayores los errores.** Cuando añadí la pendiente y la altura de la vegetación del lidar aerotransportado, los errores crecieron de forma constante con la pendiente. En general fueron mayores para ICESat-2 que para GEDI, lo que encaja con la cobertura más uniforme y las huellas más pequeñas de GEDI. Los errores fueron mínimos en terreno bajo y llano, y máximos en terreno alto y empinado. Las pruebas con distintos tamaños de huella mostraron que los 25 m de GEDI y los 100 m de ICESat-2 ya funcionaban más o menos tan bien como tamaños menores en este lugar.

La lección práctica es que la pendiente debe salir de datos de altitud de alta resolución, como el lidar aerotransportado, medidos justo debajo de cada huella del láser. Los instrumentos espaciales por sí solos no captan bien el terreno local.

## Proyecto 3: mapas más nítidos del brillo de la nieve

La cantidad de luz solar que refleja una superficie se llama albedo. La nieve recién caída refleja alrededor del 92 % de la luz solar. La nieve con polvo puede reflejar apenas un 20 %, así que absorbe más energía y se derrite antes. En la cuenca alta del río Colorado, donde el deshielo abastece de agua a millones de personas, acertar con el albedo importa para predecir cuándo y a qué velocidad se derretirá la nieve.

El problema es que ningún satélite da a la vez un detalle fino y una cobertura frecuente:

- **GOES-R**, un satélite meteorológico en posición fija sobre América, toma imágenes de la zona cada pocos minutos, pero con píxeles de 2 km.
- **MODIS** da píxeles de 500 m más o menos una vez al día.
- **Sentinel-2** da píxeles de 20 m, pero solo cada cinco días aproximadamente.

Construí un sistema en dos pasos con U-Net, un tipo de red neuronal pensado para imágenes, para combinarlos. El primer paso afina el albedo de GOES-R de 2 km a 500 m, con MODIS como objetivo. El segundo lo afina de 500 m a 20 m, con Sentinel-2. Por el camino corregí los datos de satélite por el ángulo de observación, las sombras del terreno y la confusión entre nubes y nieve. También usé imágenes de una cámara de cielo en tierra para medir la nubosidad y ayudar a distinguir las nubes de la nieve. Comprobé los resultados con mediciones en tierra de la campaña de campo SAIL del Departamento de Energía de Estados Unidos, cerca de Crested Butte, en Colorado, que duró de septiembre de 2021 a junio de 2023. Pasé el verano de 2025 en el Laboratorio Nacional Lawrence Berkeley trabajando en este proyecto.

Los resultados:

- **El primer paso funcionó bien.** Entrenado con imágenes de septiembre de 2021 a diciembre de 2022 y probado con 2023, el modelo alcanzó un R cuadrado de 0,76 con un error (RMSE) de 0,20. Las nubes fueron el principal problema. La precisión bajaba cuanto más de cada imagen tapaban las nubes, y llegaba a su máximo, alrededor de 0,80, cuando permitía entre un 25 y un 30 % de nubosidad.
- **El segundo paso fue más difícil.** Los huecos de cinco días de Sentinel-2 dejaban muy pocos datos de entrenamiento con cielo despejado. El modelo solo se volvió fiable cuando permití hasta un 40 % de nubosidad, y alcanzó un R cuadrado de 0,62 con un error de 0,16.
- **Los mapas finales tienen buen aspecto.** Los mapas de 20 m reprodujeron los bordes nítidos de la nieve y los detalles finos del terreno que se ven en Sentinel-2.

El resultado es una serie diaria continua de mapas de albedo detallados. Podrían alimentar modelos de deshielo y de agua como iSnobal, Noah-MP, VIC y SUMMA, que hoy suelen depender de valores de albedo fijos o medios. Eso podría mejorar las previsiones del momento del deshielo, la escorrentía y la entrada de agua en los embalses. He publicado el código y los mapas de albedo.

## Lo que lo une todo

Dos lecciones recorrieron los tres proyectos. La primera es que los errores ocultos son más fáciles de manejar cuando simulas todo el proceso de principio a fin, desde la física hasta lo que registraría de verdad el instrumento, que cuando intentas corregirlos después de la medición. La segunda es que los modelos que informan de su propia incertidumbre convierten los huecos en la cobertura de los datos o una geometría incómoda del sensor en un error medible, y dejan de ser un error oculto. En el proyecto de la vegetación, eso me permitió ver exactamente cuánto añadía el terreno empinado a la incertidumbre.

Tanto si el tema es un cúmulo de galaxias como un arbusto del desierto o un campo de nieve, las mejores respuestas salen de combinar modelos físicos con una ciencia de datos cuidadosa y de informar de la incertidumbre. El código de los tres proyectos está disponible en GitHub.

## Fuentes

- Nyarko Nde, T. (2026). *From the Cosmos to the Canopy: Quantifying Uncertainty Across Cosmological and Environmental Systems.* Ph.D. dissertation, Computing, Boise State University.
- Nyarko Nde, T., Wu, H.-Y., Cao, S., Kamau, G. M., Tamosiunas, A., To, C.-H. and Zhou, C. (2026). Impact of projection-induced optical selection bias on the weak lensing mass calibration of galaxy clusters. *Physical Review D*, 113, 063559. [https://doi.org/10.1103/h9xq-k9gh](https://doi.org/10.1103/h9xq-k9gh)
