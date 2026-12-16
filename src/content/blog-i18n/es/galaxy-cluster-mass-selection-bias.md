---
title: "Por qué los cúmulos de galaxias pueden parecer más pesados de lo que son"
description: "En un artículo publicado en Physical Review D en 2026, mis coautores y yo medimos cómo un efecto de selección oculto hace que los astrónomos sobrestimen entre un 20 y un 50 % la masa de los cúmulos de galaxias."
---

Los cúmulos de galaxias son los objetos más grandes del universo que se mantienen unidos por la gravedad. Uno grande contiene cientos o miles de galaxias, gas caliente y una cantidad mucho mayor de materia oscura invisible. Contar cuántos cúmulos de cada masa existen en distintos momentos de la historia cósmica es una de las mejores formas de medir de qué está hecho el universo. Ese recuento es sensible a la cantidad total de materia, a lo grumosa que es y a la naturaleza de la energía oscura.

El método solo funciona si conocemos con precisión la masa de cada cúmulo. Y no podemos pesar un cúmulo directamente. Este artículo trata de una de las razones por las que esos pesos salen mal.

El artículo, "Impact of projection-induced optical selection bias on the weak lensing mass calibration of galaxy clusters" (El efecto del sesgo de selección óptica causado por la proyección en la calibración de la masa de los cúmulos de galaxias con lentes débiles), se publicó en *Physical Review D* en marzo de 2026. Lo escribí con Hao-Yi Wu, Shulei Cao, Gladys Muthoni Kamau, Andrius Tamosiunas, Chun-Hao To y Conghao Zhou. También es el primer capítulo de mi tesis doctoral.

## Cómo encuentran y pesan los cúmulos los astrónomos

Los grandes sondeos del cielo, como el Dark Energy Survey, encuentran los cúmulos buscando aglomeraciones de galaxias. Cada cúmulo recibe un número llamado riqueza, que viene a significar cuántas galaxias le pertenecen. Los cúmulos más ricos suelen ser más pesados.

Para convertir la riqueza en masa, los astrónomos usan la lente gravitacional débil. La gravedad de un cúmulo curva la luz de las galaxias que tiene detrás y deforma ligeramente sus formas. Cuanto más fuerte es la deformación, más masa tiene el cúmulo. Promediando la señal de lente de muchos cúmulos de riqueza parecida, los astrónomos calibran la relación entre riqueza y masa.

## El problema: mirar a través de una multitud

Imagina que miras de noche a lo largo de una calle larga. Las luces de edificios que están muy lejos unos de otros pueden alinearse y parecer un solo grupo brillante. En el cielo pasa lo mismo. Un sondeo no puede medir con precisión la distancia a las galaxias, así que las galaxias que están delante o detrás de un cúmulo, en la misma línea de visión, pueden contarse como miembros. Eso hace que el cúmulo parezca más rico de lo que es.

Aquí está la trampa. Esa misma materia de más en la línea de visión también se suma a la señal de lente, porque la lente responde a toda la masa que hay en el camino de la luz. Así que un cúmulo que está en una línea de visión abarrotada recibe a la vez un impulso en la riqueza y otro en la señal de lente. Los cúmulos también pueden tener formas alargadas, como un balón de rugby, y uno que apunta hacia nosotros muestra el mismo doble impulso.

Hay un segundo efecto. Los cúmulos pequeños son muchísimo más numerosos que los grandes. Así que, cuando eliges todos los cúmulos dentro de un rango de riqueza, la muestra contiene muchos cúmulos pequeños cuya riqueza salió inflada y solo unos pocos cúmulos grandes cuya riqueza salió baja. Es decir, al seleccionar todos los cúmulos que parecen tener cierto número de galaxias, obtienes muchos cúmulos pequeños que solo parecen así de grandes por galaxias contadas por error. Y obtienes solo unos pocos cúmulos de verdad grandes que parecen más pequeños de lo que son. En conjunto, los cúmulos seleccionados por riqueza muestran una señal de lente media más fuerte de la que produciría su masa real. Cuando los astrónomos convierten esa señal en masa, la masa sale demasiado alta.

## Qué hicimos

Usamos dos simulaciones por ordenador del universo, independientes y construidas de formas distintas:

- **MiniUchuu:** una simulación que usa la masa de cada concentración de materia oscura para decidir cuántas galaxias debe contener. Después contamos las galaxias dentro de un cilindro largo a lo largo de la línea de visión, imitando el desenfoque de las distancias de un sondeo.
- **Cardinal:** un cielo sintético detallado hecho para el Dark Energy Survey, que cubre unos 5.000 grados cuadrados. Tiene colores de galaxias realistas, así que pudimos ejecutar redMaPPer, la herramienta de búsqueda de cúmulos que usa de verdad el sondeo.

En las dos conocíamos la masa real de cada cúmulo. Agrupamos los cúmulos en cuatro rangos de riqueza, calculamos sus señales de lente y después hicimos una medición de masa simulada como la haría un sondeo real, con las incertidumbres que se esperan del primer año de datos del Dark Energy Survey. Comparar la masa medida con la masa real mostró el tamaño del sesgo.

## Qué encontramos

- **MiniUchuu:** las masas salieron alrededor de un 25 % demasiado altas a escalas pequeñas (a menos de unos 3 millones de pársecs del centro del cúmulo) y alrededor de un 50 % demasiado altas a escalas grandes. Combinando todas las escalas salió alrededor de un 25 %, y el sesgo apenas cambió con la riqueza.
- **Cardinal:** las masas salieron entre un 20 y un 40 % demasiado altas a escalas pequeñas y entre un 20 y un 80 % a escalas grandes, o entre un 20 y un 50 % con todas las escalas combinadas. El peor caso, alrededor del 80 %, vino de los cúmulos menos ricos y más lejanos, donde las estimaciones de distancia son más borrosas.

Las dos simulaciones no coincidieron en el tamaño porque modelan las galaxias y encuentran los cúmulos de forma distinta. Coincidieron en lo principal.

Como comparación, un estudio de unos 1.000 cúmulos encontrados con el South Pole Telescope, que elige los cúmulos por su gas caliente y así evita este problema, encontró que otras fuentes de error conocidas desplazan las masas de lente entre un 5 y un 10 %, y un 16 % como máximo. El sesgo de selección que medimos es varias veces mayor. Es la fuente de error conocida más dañina al pesar cúmulos encontrados por sus galaxias.

Puede que nuestra configuración de MiniUchuu incluso se quede corta. Para imitar el desenfoque de las distancias, contamos las galaxias dentro de una ventana de unos 140 millones de años luz de profundidad (30 h⁻¹ megapársecs comóviles). Estudios recientes sugieren que el desenfoque real llega más lejos.

## Qué se puede hacer

El sesgo no se puede ignorar, pero se puede manejar. Hablamos de varios enfoques:

- **Mejores distancias.** Las mediciones espectroscópicas dan distancias precisas a las galaxias miembro y ayudan a separar los miembros reales de las galaxias que solo se alinean por casualidad.
- **Más de un tipo de datos.** Comparar los cúmulos encontrados por sus galaxias con los encontrados por su gas caliente, en rayos X o en microondas, puede revelar el tamaño del sesgo.
- **Autocalibración.** Combinar la lente con la forma en que los cúmulos y las galaxias se agrupan unos alrededor de otros permite medir el sesgo a partir de los datos.
- **Modelado directo.** Ejecutar simulaciones que imitan el sondeo completo, desde la composición del universo hasta las mediciones finales, incorpora el sesgo al modelo desde el principio. Lo vemos como el camino más prometedor, porque el tamaño del sesgo depende del modelo de galaxias, del buscador de cúmulos y de las escalas usadas.

Esto importa porque los próximos sondeos, como el Legacy Survey of Space and Time del Observatorio Vera C. Rubin, Euclid y el telescopio espacial Roman, encontrarán muchísimos más cúmulos que nunca. Con tantos cúmulos, el ruido aleatorio se reduce, y sesgos como este pasan a ser el principal límite de lo que podemos aprender.

El clúster de computación Borah de la Universidad Estatal de Boise aportó buena parte de la potencia de cálculo de este trabajo.

## Fuentes

- Nyarko Nde, T., Wu, H.-Y., Cao, S., Kamau, G. M., Tamosiunas, A., To, C.-H. and Zhou, C. (2026). Impact of projection-induced optical selection bias on the weak lensing mass calibration of galaxy clusters. *Physical Review D*, 113, 063559. [https://doi.org/10.1103/h9xq-k9gh](https://doi.org/10.1103/h9xq-k9gh)
