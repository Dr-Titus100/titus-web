---
title: "Sankofa Snake ya está en la web"
description: "Sankofa Snake, un juego gratuito de la serpiente con nueve niveles inspirados en la cultura de Ghana, ya se puede jugar en el navegador de un ordenador, un teléfono o una tableta."
---

Sankofa Snake ya se puede jugar en la web. Es un juego gratuito de la serpiente que funciona en el navegador de un ordenador, un teléfono o una tableta, sin instalar nada ni crear una cuenta. Guías por el tablero una serpiente hecha de bloques de kente tejido y recoges conchas de cauri. El juego tiene nueve niveles, y cada uno te lleva a un mundo nuevo con una regla nueva que aprender.

Puedes jugar ahora en [titusnyarkonde.com/es/games/sankofa-snake](https://titusnyarkonde.com/es/games/sankofa-snake/). Las pantallas del juego están en inglés por ahora.

<img src="../../../media/sankofa-snake-promo-highlights.gif" alt="Momentos de Sankofa Snake: los nueve mundos de los niveles, una disposición nueva del Mercado en cada partida y la escala de cinco notas que suenan los cauris" width="720" height="405" style="height: auto" loading="lazy">

## De dónde viene el nombre

Sankofa es una palabra akan de Ghana. Significa "vuelve y recógelo". El pájaro Sankofa es uno de los símbolos adinkra, y muestra un pájaro que gira la cabeza hacia atrás para recoger un huevo de su lomo. Ese pájaro es el logotipo del juego. Es un juego de la serpiente, pero el logotipo es un pájaro. Sí, puedes verlo como la serpiente que se da la vuelta para morderse la cola. Sin embargo, la razón principal es unir el juego a la cultura de Ghana, y el símbolo Sankofa era lo más cercano que se me ocurrió. Sankofa representa el gesto de volver al pasado para recoger sus lecciones. Así que no tiene nada de malo aprender del pasado.

El resto del juego también se inspira en Ghana. La serpiente y el marco del tablero usan los colores y las franjas cruzadas de la tela kente. La serpiente come conchas de cauri, que la gente de África Occidental usó en su día como dinero. Los vehículos de la carretera son trotros, los minibuses compartidos que se ven por toda Ghana, y taxis. El último nivel es una aldea de tejedores lleno de telares.

Dibujé yo mismo cada imagen del juego, con código, e hice también cada sonido con código. El juego no carga archivos de imagen, ni grabaciones de sonido, ni imágenes de archivo. Los dibujos de kente siguen la forma en que se teje el kente, pero no copian ningún diseño de tela con nombre, y el pájaro es un dibujo nuevo de la idea de Sankofa.

El juego empezó como un pequeño juego de la serpiente que hice en R Shiny durante mis estudios de máster en Kigali, en Ruanda, y que partía de [shiny_snake_loader de Adam Spannbauer (licencia MIT)](https://github.com/AdamSpannbauer/shiny_snake_loader.git). Sin embargo, Sankofa Snake es un juego nuevo, escrito desde cero para la web, y no comparte código con aquel primero.

## Cómo se juega

La idea es sencilla. Lleva la serpiente hasta una concha de cauri y cómetela. La serpiente crece un bloque con cada concha, así que el tablero se llena a medida que avanzas. Come 20 cauris para superar un nivel y abrir el siguiente.

La partida termina si la serpiente choca contra su propia cola, un obstáculo o un vehículo. En los tres primeros niveles, la serpiente puede salir por un lado del tablero y volver a entrar por el otro. A partir de la Ciudad, el borde del tablero es un muro.

**En un ordenador**, se dirige con las flechas del teclado o con W, A, S y D. Pulsa Espacio, P o Escape para hacer una pausa, y M para quitar o poner el sonido.

**En un teléfono o una tableta**, pulsa los botones de flecha que hay debajo del tablero, o desliza el dedo sobre el tablero en la dirección que quieres que tome la serpiente. Toca el tablero para hacer una pausa. Si giras la pantalla del teléfono o de la tableta a horizontal, las flechas se colocan al lado del tablero.

El juego se pausa solo cuando cambias a otra pestaña o aplicación, así que una llamada o un mensaje nunca te hacen perder una partida.

## Estrellas y puntuaciones

Superar un nivel da una estrella. Puedes ganar hasta dos estrellas más con una puntuación alta y un final rápido. Cada cauri vale más puntos cuando la serpiente ya ha acelerado, y el juego añade un premio de tiempo cuando superas un nivel deprisa. Si quieres las tres estrellas, tendrás que ser rápido y constante a la vez.

## Los nueve niveles

| Nivel | Mundo | Qué cambia |
| --- | --- | --- |
| 1 | Granja (Farm) | Aquí aprendes los controles. Los bordes dan la vuelta, y la serpiente mantiene la misma velocidad todo el tiempo. |
| 2 | Parque (Park) | La serpiente acelera cada 5 cauris. |
| 3 | Mercado (Market) | Los puestos del mercado tapan partes del tablero, así que tienes que esquivarlos. |
| 4 | Ciudad (City) | El borde del tablero pasa a ser un muro sólido. Chocar con él termina la partida. |
| 5 | Carretera (Road) | Trotros y taxis cruzan el tablero. Se paran ante la serpiente, así que cruzas la carretera por delante o por detrás de ellos. |
| 6 | Laboratorio (Lab) | Aparecen potenciadores en el tablero durante poco tiempo. |
| 7 | Laberinto (Maze) | Los pasillos estrechos dejan poco espacio para girar, así que tienes que planear el camino hasta cada cauri. |
| 8 | Océano (Ocean) | Las corrientes empujan a la serpiente una casilla hacia un lado cuando las cruza, y la hacen más rápida cuando nada a lo largo de ellas. |
| 9 | Aldea de tejedores (Weaving village) | Reúne todos los retos a la máxima velocidad, con muros, telares, trotros, corrientes y potenciadores. |

El tablero cambia cada vez que juegas. Cada partida pone los puestos, los edificios, las carreteras, las mesas del laboratorio, las corrientes, las canoas y los telares en sitios nuevos, y el Laberinto es un laberinto completamente nuevo cada vez. El juego siempre deja libres al empezar las casillas que hay delante de la serpiente, y se asegura de que la serpiente pueda llegar a todas las casillas abiertas del tablero. Ninguna parte del tablero queda nunca aislada.

### Potenciadores

A partir del Laboratorio, aparecen potenciadores durante poco tiempo después de algunos cauris. Cada uno hace algo distinto:

- El **reloj de arena dorado** es la cámara lenta. La serpiente se mueve más despacio durante un rato.
- Las **flechas rojas** encogen la serpiente, para que ocupe menos tablero.
- El **lazo verde** deja que la serpiente atraviese su propia cola una vez.

### Corrientes

El Océano y el Aldea de tejedores tienen corrientes, que aparecen como flechas en el tablero. Cuando la serpiente cruza una corriente, el agua la empuja una casilla en la dirección de las flechas. Cuando nada a lo largo de una corriente, en la misma dirección que las flechas, la serpiente va una vez y media más rápido. Cuando nada contra una corriente, en la dirección opuesta a las flechas, va a la mitad de su velocidad. En cualquier caso, vuelve a su velocidad normal en cuanto su cabeza sale de la corriente. Puedes usar las corrientes para llegar antes a un cauri, pero nadar contra ellas te hace perder tiempo, y un empujón en mal momento puede mandar a la serpiente contra una canoa si no tienes cuidado.

## Tres formas más de jugar

**El desafío diario** cambia cada día. La fecha elige uno de los nueve mundos, si los bordes dan la vuelta o son muros, a qué velocidad va la serpiente y si aparecen potenciadores. Todo el mundo recibe el mismo desafío en la misma fecha, con los cauris en los mismos sitios, así que puedes comparar puntuaciones con tus amigos. Un desafío nuevo empieza a medianoche en tu zona horaria. Supéralo varios días seguidos para formar una racha.

**El juego libre** es el clásico juego de la serpiente, en cualquier mundo que hayas abierto hasta ahora, con bordes que dan la vuelta o con muros. No hay ninguna meta. Sigues hasta que la serpiente choca, y el juego recuerda tu mejor número de cauris en cada mundo.

**La práctica** abre los nueve niveles a una velocidad más lenta y constante. Chocar con algo solo detiene la serpiente hasta que eliges una dirección nueva, así que la partida nunca termina. Es una buena forma de aprender un nivel difícil, y va bien para una demostración en clase.

## Sonido

Cada mundo tiene su propio instrumento. Cada cauri que comes toca la nota siguiente de una escala de cinco notas en ese instrumento, así que una buena partida suena como una melodía corta.

| Mundo | Instrumento |
| --- | --- |
| Granja | El gyil, un xilófono de madera del Alto Oeste de Ghana |
| Parque | Una flauta de bambú |
| Mercado | Una campana de hierro |
| Ciudad | Una cuerda de guitarra |
| Carretera | Una bocina |
| Laboratorio | Una campanilla de cristal |
| Laberinto | Un tambor de tronco grave |
| Océano | Gotas de agua |
| Aldea de tejedores | El gyil y la campana juntos |

También hay sonidos cortos para un potenciador, una corriente, un choque y un nivel superado. En los teléfonos que lo admiten, sobre todo los Android, comer un cauri, chocar y superar un nivel también producen una vibración corta. Puedes activar o desactivar el sonido y la vibración en la pantalla How to play del juego.

## Jugar con teclado o con un lector de pantalla

Puedes jugar todo el juego solo con el teclado, menús incluidos. El juego también cuenta a quienes usan un lector de pantalla lo que va pasando, como cada cauri comido, la aparición de un potenciador, un choque o un nivel superado, junto con la puntuación.

## Tu privacidad

Tus puntuaciones, estrellas, niveles superados, racha diaria y ajustes se quedan en tu propio navegador, en tu propio dispositivo. El juego no envía nada a ningún servidor, y no tiene anuncios ni rastreadores. Si quieres empezar de cero, el botón Reset progress de la pantalla How to play borra tu progreso después de pedirte confirmación.

La página del juego en mi sitio web también tiene un espacio para reseñas, donde puedes decir qué te parece el juego y cuál es tu nivel favorito. Mi sitio guarda esas reseñas, como explica su página de privacidad.

## Recursos

Aquí puedes encontrar el juego, su código y las guías que lo acompañan.

- [La página del juego](https://titusnyarkonde.com/es/games/sankofa-snake/) en mi sitio web tiene el juego, una página de cómo jugar y las reseñas de la comunidad.
- [El código en GitHub](https://github.com/Dr-Titus100/sankofa-snake) está abierto para que cualquiera lo lea, junto con los archivos de los niveles y las pruebas. También puedes ver cada cambio que he hecho.
- Las guías didácticas son seis lecciones que usan el propio código del juego para enseñar programación. Tratan la cuadrícula y cómo se mueve la serpiente, las reglas como funciones, los niveles como datos, el azar y las semillas, el bucle del juego y el tiempo, y la detección de choques. Cada lección empieza con algo que los alumnos ven mientras juegan, y luego tiene preguntas para responder en papel, ejercicios con el teclado y notas para el profesor con las respuestas. Sirven para una clase de bachillerato, un primer curso universitario o un club de programación.
- El juego también existe en una versión de escritorio en Python, hecha con Pygame, y en una versión para el navegador en R, hecha con Shiny. Las dos se juegan exactamente igual que el juego web, con los mismos nueve niveles, el mismo desafío diario y los mismos sonidos. Las guías didácticas están en TypeScript para el juego web, y en Python y R para las versiones de Pygame y Shiny, respectivamente.
- El [registro de cambios](https://github.com/Dr-Titus100/sankofa-snake/blob/main/CHANGELOG.md) enumera cada cambio de cada versión. El sitio web tenía la versión 0.10.2 cuando escribí esta entrada.

## La licencia

Sankofa Snake es gratuito, y el código se puede leer, copiar, cambiar, compartir y usar para enseñar libremente con la Sankofa Snake License. Funciona como la conocida licencia MIT, con dos límites. Sin mi permiso por escrito, nadie puede publicar el juego ni una versión suya en una tienda de aplicaciones, y nadie puede hacer una versión en 3D. Me he reservado esas dos cosas porque son justo en lo que trabajo ahora.

El nombre "Sankofa Snake" y el logotipo del pájaro son del juego oficial, así que si haces tu propia versión, dale su propio nombre y su propio logotipo.

## Lo que viene

La versión web es el primer paso. Tengo dos más previstos.

**Aplicaciones para el teléfono.** Voy a llevar Sankofa Snake a la App Store y a Google Play, para que puedas instalarlo en el teléfono como cualquier otra aplicación. El juego ya funciona bien en el navegador del teléfono, con los botones de flecha, los deslizamientos y la vibración, así que las aplicaciones partirán de lo que ya existe. Las aplicaciones usarán las mismas reglas que el juego web, así que los niveles y el desafío diario serán iguales en todas partes.

**Una versión en 3D.** También pienso hacer más adelante una versión en 3D de Sankofa Snake.

## Por dónde empezar

Abre [el juego](https://titusnyarkonde.com/es/games/sankofa-snake/), empieza en la Granja y mira hasta dónde llegas. Prueba los desafíos diarios y mira si consigues empezar una racha. Si te gusta, o si algo no funciona como esperas, deja una reseña en la página del juego. Me encantaría saber cuál es tu nivel favorito.
