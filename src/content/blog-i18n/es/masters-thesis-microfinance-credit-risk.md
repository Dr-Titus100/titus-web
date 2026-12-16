---
title: "¿Qué hace justo un microcrédito y cuándo dejan de pagar los prestatarios?"
description: "Mi tesis de máster estudió los tipos de interés y los impagos de préstamos en una institución de microfinanzas de Ghana, con matemáticas y con registros reales de préstamos."
---

En junio de 2020 defendí mi tesis de Máster en Ciencias Matemáticas en el African Institute for Mathematical Sciences (AIMS) de Kigali, en Ruanda. La profesora Corina Constantinescu, de la Universidad de Liverpool, dirigió mi tesis. Su título es "Credit Risk Modelling in Microfinance: A Case Study of a Microfinance Institution (MFI) in Ghana".

Las instituciones de microfinanzas prestan pequeñas cantidades a personas que los bancos suelen rechazar, como comerciantes de mercado, agricultores y dueños de pequeños negocios. Estos préstamos pueden ayudar a una familia a abrir o hacer crecer un negocio. También suelen tener tipos de interés muy altos, y muchos prestatarios no hacen los pagos previstos y acaban debiendo dinero vencido. Yo quería saber dos cosas. ¿Cómo sería un tipo de interés justo para un microcrédito? ¿Y qué predice de verdad que un prestatario deje de pagar?

## Primera parte: una fórmula para un tipo de interés justo

Los economistas Robert Jarrow y Philip Protter señalaron que casi ninguna investigación se había preguntado cómo fijar tipos de interés justos en las microfinanzas. Dieron una definición teórica de tipo justo. Mi tesis partió de esa definición y añadió una condición. Un tipo justo debería permitir además que los prestatarios devuelvan todo lo que puedan mientras el prestamista recupera todo lo que puede. Lo planteé como un problema de optimización, que es una forma de encontrar el mejor valor posible dentro de un conjunto de límites.

A partir de ahí obtuve una fórmula de cálculo rápido que un regulador podría usar para estimar un tipo justo sin años de datos detallados. La desarrollé de dos maneras, con dos métodos habituales de devolver un préstamo (un fondo de amortización y una anualidad constante). Las dos dieron el mismo tipo. La versión con anualidad constante exige muchos más cálculos cuando un préstamo dura más de tres periodos.

La fórmula mostró que los tipos justos de los microcréditos suben muy deprisa, de forma exponencial, a medida que sube el tipo de interés de referencia de la economía. También aumentan rápido cuando los impagos se vuelven más frecuentes o cuando el coste de conceder y vigilar un préstamo es grande en comparación con el propio préstamo. En un escenario, con el tipo del Banco de Ghana en el 14,5 % y un prestamista que gastaba el 10 % del valor del préstamo en concederlo y vigilarlo, el tipo justo salió de un 37 % como máximo.

## Segunda parte: por qué los préstamos en grupo funcionan mejor con un líder

Muchos microcréditos se conceden a grupos de prestatarios que comparten la responsabilidad de devolverlos. Construí un modelo de cómo se influyen las personas dentro de un grupo. Mostró que cuatro cosas reducen el riesgo de impago en un préstamo en grupo:

- tener un líder de grupo que vigile a los demás miembros
- conceder préstamos cada vez mayores a los prestatarios que pagan
- cobrar tipos cada vez más bajos en esos préstamos mayores
- vincular la institución de microfinanzas con un banco convencional, para que los prestatarios puedan aspirar a préstamos mayores más adelante

## Tercera parte: lo que mostraron los registros reales

Para los datos trabajé con una institución de microfinanzas de Ghana que tiene oficinas en Accra, Ashaiman, Tamale y Bolgatanga y unos 22 000 clientes. La muestra cubría 4450 clientes. Quité 46 porque sus registros tenían demasiados errores o valores ausentes.

Los registros no decían quién había incurrido en impago, así que necesitaba una regla. Consideré que un prestatario había entrado en impago cuando llevaba más de 91 días de retraso en los pagos, lo que coincide con el plazo de tres meses de una letra del Tesoro. Con esa regla, 3687 prestatarios habían entrado en impago y 717 no. Los tipos de interés eran altos. Alrededor de tres de cada cuatro préstamos tenían un tipo superior al 50 % anual.

Usé el análisis de supervivencia, un conjunto de métodos pensado para estudiar cuánto tarda algo en ocurrir. Los médicos lo usan para estudiar cuánto viven los pacientes después de un tratamiento. Aquí, el "suceso" era el impago del microcrédito.

Los resultados principales:

- **Los seis primeros meses eran seguros.** Casi nadie dejó de pagar en los seis primeros meses de un préstamo. A partir de ahí, los impagos aumentaron deprisa. La mediana del tiempo hasta el impago fue de ocho meses.
- **La frecuencia de pago era lo que más importaba.** Los prestatarios que pagaban cada semana entraban en impago antes que los que pagaban cada mes, con medianas de 8 y 10 meses. En todos los modelos que ajusté, la frecuencia de pago fue el predictor más fuerte del impago. Alrededor del 92 % de los clientes de la institución pagaba cada semana.
- **Un interés alto no predecía por sí solo el impago.** Los prestatarios que pagaban más del 50 % y los que pagaban menos tenían curvas de supervivencia parecidas. Los tipos de interés parecían influir en combinación con otros factores, y su efecto cambiaba a lo largo de la vida del préstamo.
- **El sexo no marcaba ninguna diferencia.** El sexo fue el único factor que no resultó estadísticamente significativo en ningún modelo.
- **Los préstamos al personal eran los más seguros.** Los préstamos al propio personal de la institución duraban más, con una mediana de 13 meses antes del impago, probablemente porque el personal paga directamente de su sueldo.

En conjunto, los modelos predijeron bien los impagos alrededor del 71 % de las veces. Su exactitud aumentaba a lo largo de la vida de un préstamo, porque la mayor parte de la información sobre el impago llega después del sexto mes.

## Lo que recomendé

- Mantener cortos los microcréditos, de no más de 8 a 10 meses.
- Fijar un límite legal a los tipos de interés de las microfinanzas. Propuse que no superaran el triple del tipo del Banco de Ghana, una vez que los prestamistas reduzcan sus tasas de impago.
- Premiar a los buenos prestatarios con préstamos mayores a tipos más bajos.
- Nombrar siempre en los préstamos en grupo a un líder con buenos lazos sociales.
- Asociarse con bancos convencionales.
- Recoger y guardar bien los datos. Gran parte de mi tiempo se fue en limpiar registros desordenados.

El estudio usó un solo prestamista, así que los resultados pueden ser distintos en otros lugares. Un año después, mis coautores y yo usamos los datos del mismo prestamista en un artículo publicado que aplica el aprendizaje automático a la misma pregunta. Ese artículo tiene [su propia entrada en este blog](../machine-learning-microcredit-scoring/).

## Fuentes

- Nde, T. N. (2020). *Credit Risk Modelling in Microfinance: A Case Study of a Microfinance Institution (MFI) in Ghana.* MSc thesis, African Institute for Mathematical Sciences, Rwanda.
- Jarrow, R. and Protter, P. (2019). Fair microfinance loan rates. *International Review of Finance*, 19, 909–918.
