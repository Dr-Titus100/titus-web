---
title: "¿Puede el aprendizaje automático evaluar a un prestatario sin historial de crédito?"
description: "En un artículo publicado en 2021, mis coautores y yo mostramos que herramientas comunes de aprendizaje automático pueden clasificar a los prestatarios de microcréditos en grupos de riesgo a partir de datos básicos como la edad, el importe del préstamo y el tipo de interés."
---

Cuando pides un préstamo en muchos países, el prestamista consulta tu historial de crédito. Una agencia de crédito guarda un registro de tus préstamos anteriores y de si los devolviste. Un informe del Banco Mundial de 2017 halló que casi un tercio de los adultos del mundo no tenía cuenta bancaria. Muchos de ellos piden prestado a instituciones de microfinanzas, y la mayoría no tiene ningún historial de crédito. Eso deja al prestamista adivinando quién va a pagar, y así es difícil fijar un precio justo.

Nuestro artículo, "A Machine Learning Approach for Micro-Credit Scoring", se preguntaba si el aprendizaje automático podía llenar ese vacío. Lo escribí con Apostolos Ampountolas, de la Universidad Brunel de Londres, Paresh Date, también de Brunel, y Corina Constantinescu, de la Universidad de Liverpool. La revista *Risks* lo publicó en marzo de 2021. La investigación nació de mi tesis de máster en AIMS Ruanda.

## Los datos

Innovative Microfinance Limited, una entidad de microcrédito de Ghana, compartió los registros de los préstamos que concedió entre enero de 2012 y julio de 2018, un periodo en el que la economía y la política de Ghana fueron estables. El extracto cubría 4450 clientes. Quitamos 46 filas que tenían demasiados valores ausentes.

Usamos siete datos de cada préstamo:

- la edad, el sexo y el estado civil del prestatario
- el importe del préstamo (usamos su logaritmo para domar la enorme dispersión de los importes)
- si el prestatario pagaba cada semana o cada mes
- el tipo de interés, convertido en tipo anual para poder comparar préstamos de distinta duración
- el número de pagos necesarios para saldar el préstamo

Clasificamos a los prestatarios en tres grupos de riesgo según su retraso:

- **Bueno:** sin retraso, o con menos de 30 días de retraso
- **Medio:** entre 30 y 91 días de retraso
- **Malo:** más de 91 días de retraso

## Un conjunto de datos descompensado (desequilibrado)

Alrededor del 84 % de los prestatarios estaba en el grupo malo. Eso crea una trampa. Un modelo puede obtener una buena puntuación prediciendo "malo" para todo el mundo, sin aprender nada útil. Para evitarlo usamos una técnica llamada SMOTENC, que crea ejemplos sintéticos realistas de los grupos más pequeños. Después del equilibrado, el grupo más grande representaba alrededor del 36 % de los datos. Luego entrenamos cada modelo con el 80 % de los datos y lo probamos con el 20 % restante, que los modelos no vieron durante el entrenamiento.

## Qué modelos funcionaron mejor

Probamos siete modelos. Esta es la frecuencia con la que cada uno colocó a un prestatario en el grupo correcto con los datos de prueba:

| Modelo | Exactitud |
| --- | --- |
| AdaBoost | 81,2 % |
| XGBoost | 81,0 % |
| Bosque aleatorio | 80,8 % |
| Árboles extremos | 79,8 % |
| Árbol de decisión | 78,5 % |
| k vecinos más cercanos | 77,8 % |
| Perceptrón multicapa | 71,6 % |

Los tres primeros son métodos de conjunto. Cada uno combina muchos árboles de decisión sencillos y los deja votar. Terminaron a menos de 0,4 puntos porcentuales entre sí, así que cualquiera de ellos serviría. El perceptrón multicapa, una red neuronal, quedó el último, y añadirle más capas o nodos no la mejoró.

La mayoría de los errores se produjeron entre los grupos bueno y medio. La frontera entre un prestatario que lleva unas semanas de retraso y otro que lleva un mes es difusa, así que tiene sentido. Los modelos eran más fiables con el grupo malo. Por ejemplo, cuando XGBoost clasificaba a un prestatario como malo, acertaba el 94 % de las veces.

## Qué predice el impago

Medimos cuánto ayudaba cada dato a los modelos barajándolo y viendo cuánto bajaba la exactitud. En los tres mejores modelos, los tres predictores más útiles fueron:

1. la edad del prestatario
2. el importe del préstamo
3. el tipo de interés anual

El resultado sobre el tipo de interés encaja con trabajos anteriores que sostienen que los tipos muy altos empujan al impago a los prestatarios de microfinanzas. El sexo fue el dato menos útil, muy probablemente porque casi todos los prestatarios eran mujeres. Eso coincide con lo que encuentran los estudios de microfinanzas en todo el mundo, donde alrededor de tres de cada cuatro clientes son mujeres. Las variables numéricas, como la edad y el importe, pesaron más que las categóricas, como el estado civil.

El número de pagos también importaba, lo que concuerda con [mi tesis de máster](../masters-thesis-microfinance-credit-risk/). Allí encontré que los impagos de estos préstamos aumentaban con fuerza a partir de unos seis meses.

## Por qué importa

Estos modelos son gratuitos, conocidos y baratos de ejecutar. Un prestamista pequeño de un país en desarrollo podría usarlos para evaluar a nuevos prestatarios sin una agencia de crédito, con información que ya recoge. La división en tres grupos también ayuda a los prestamistas en la práctica. Pueden aprobar al grupo bueno, rechazar al grupo malo y examinar con más atención a los prestatarios del grupo medio.

## Límites y próximos pasos

Los datos procedían de un solo prestamista en un solo país durante un periodo económico tranquilo, así que los resultados exactos pueden no repetirse en otros lugares. Los modelos también toman una instantánea. No predicen cuánto tiempo permanecerá un prestatario en un grupo de riesgo antes de pasar a otro. Para trabajos futuros pensábamos estudiar tipos de interés justos, añadir factores económicos como la inflación y el desempleo y analizar el efecto de crisis económicas como la pandemia de COVID-19.

## Fuentes

- Ampountolas, A., Nyarko Nde, T., Date, P. and Constantinescu, C. (2021). A Machine Learning Approach for Micro-Credit Scoring. *Risks*, 9(3), 50. [https://doi.org/10.3390/risks9030050](https://doi.org/10.3390/risks9030050)
