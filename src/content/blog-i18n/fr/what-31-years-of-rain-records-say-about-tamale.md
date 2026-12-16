---
title: "Ce que 31 ans de relevés de pluie disent de Tamale"
description: "Mon mémoire de licence a utilisé la statistique pour décrire la quantité de pluie qui tombe à Tamale, au Ghana, savoir si elle change et ce que pourraient apporter les années suivantes."
---

En 2018, j'ai terminé une licence (BSc) en sciences actuarielles à la University for Development Studies, au Ghana. Mon projet de fin d'études, dirigé par le Dr Ernest Zamanah au département de statistique, posait une question simple sur mon environnement. Combien de pluie tombe à Tamale, et peut-on la prévoir ?

Ce billet présente ce que j'ai fait et ce que j'ai trouvé, en termes simples. Le titre complet du mémoire est « Gamma distribution modelling and time series analysis and forecasting on rainfall in Tamale Metropolitan Assembly ».

## Pourquoi la pluie compte tant à Tamale

Tamale est la capitale de la Région du Nord du Ghana. La métropole couvre environ 647 kilomètres carrés, et une grande partie de ses terres rurales est cultivée. La plupart des agriculteurs du nord comptent sur la pluie pour arroser leurs cultures, avec peu ou pas d'irrigation. Une saison des pluies tardive ou faible peut signifier une mauvaise récolte.

La pluie remplit aussi les sources d'eau de la ville. L'agglomération de Tamale compte peu de rivières permanentes. Ses cours d'eau rétrécissent pendant la saison sèche, et les habitants dépendent de mares creusées, de barrages et de puits, qui ont tous besoin de la pluie pour se remplir. Les fortes averses peuvent aussi inonder certains quartiers.

Une bonne prévision des pluies est donc utile aux agriculteurs, aux responsables de l'eau et au bureau météorologique local.

## Les données

J'ai travaillé avec les cumuls mensuels de pluie du bureau météorologique de Tamale, de janvier 1987 à décembre 2017. Cela fait 31 ans, soit 372 mois. Trois mois n'avaient pas de relevé. J'ai comblé ces trois trous avec une méthode classique appelée espérance-maximisation, qui estime une valeur manquante à partir de la structure du reste des données. Trois trous sur 372 représentent moins de 1 % du relevé.

Le nord du Ghana a une seule saison des pluies par an. Dans mes données, chaque mois de mars à octobre a reçu au moins un peu de pluie au cours de chacune des 31 années. Je les ai appelés les mois humides. De novembre à février, c'étaient les mois secs, où beaucoup d'années n'ont enregistré aucune pluie.

## Combien de pluie tombe pendant un mois humide

Sur l'ensemble des mois humides, la moyenne était d'environ 132 mm de pluie. La médiane était d'environ 122 mm, ce qui veut dire que la moitié des mois humides en ont reçu moins et l'autre moitié plus. Le mois le plus pluvieux du relevé a reçu 495,8 mm.

Les chiffres étaient déséquilibrés (c'est-à-dire que la distribution était inégale). La plupart des mois humides se situaient dans une plage modérée, et quelques-uns étaient beaucoup plus pluvieux que les autres. Un mois typique s'écartait de la moyenne d'environ 85 mm. Trois tests différents ont confirmé que les données ne suivaient pas la courbe en cloche bien connue (c'est-à-dire qu'elles n'étaient ni symétriques ni distribuées normalement).

## Une meilleure forme pour la pluie : la loi gamma

Les statisticiens décrivent souvent la pluie par une courbe appelée loi gamma. Elle convient aux quantités qui ne peuvent pas descendre sous zéro et qui ont une longue queue du côté des fortes valeurs. Cela correspond bien à la distribution des pluies dans la métropole de Tamale.

J'ai ajusté une courbe gamma aux cumuls des mois humides. Ses deux paramètres sont ressortis avec une forme de 1,78 et une échelle de 73,87. En les multipliant, on obtient environ 131,5 mm, ce qui correspond à la moyenne observée.

J'ai ensuite vérifié l'ajustement avec trois tests d'adéquation (khi deux, Kolmogorov-Smirnov et Anderson-Darling). Chacun compare la courbe aux données réelles et se demande si l'écart entre les deux dépasse ce que produirait le hasard. Les trois ont accepté la courbe gamma au niveau de confiance habituel de 95 %. Autrement dit, la courbe gamma décrit assez bien la pluie des mois humides de Tamale pour servir au calcul de probabilités de pluie.

En pratique, cette courbe permet d'associer une probabilité à une quantité de pluie. On peut par exemple se demander à quelle fréquence un mois humide à Tamale reçoit plus de 200 mm.

## Tamale devient-elle plus sèche ?

J'ai cherché une tendance à long terme de plusieurs façons.

D'abord, j'ai ajusté quelques droites et courbes de tendance simples aux 31 années de données mensuelles. Le meilleur ajustement était une courbe douce qui montait légèrement les premières années puis redescendait.

Ensuite, j'ai fait des tests de tendance formels, qui se demandent si une structure est assez forte pour écarter le hasard. Le test de Mann-Kendall, un choix courant pour les données climatiques, a donné une valeur p de 0,967. En termes simples, une baisse aussi faible apparaîtrait par hasard presque à chaque fois, même si rien ne changeait. Une version du test qui tient compte des saisons a donné la même réponse (p = 0,966). Deux tests plus simples n'ont pas non plus trouvé de tendance nette.

La légère baisse de la courbe ajustée n'est donc pas statistiquement significative. De 1987 à 2017, les relevés n'ont fourni aucune preuve solide d'une hausse ou d'une baisse des pluies à Tamale. Cela rejoint une étude antérieure sur le nord du Ghana (Amankwa, 2014), qui a appliqué le même test de Mann-Kendall à 50 ans de données sans trouver non plus de tendance significative des pluies.

Même sans tendance, l'approvisionnement en eau de la ville dépend beaucoup de la pluie. Dans le mémoire, j'ai recommandé aux habitants et aux responsables de continuer à développer d'autres sources d'eau par précaution.

## Prévoir les trois années suivantes

La pluie à Tamale suit un cycle annuel très marqué, j'ai donc utilisé une méthode de prévision conçue pour les saisons qui se répètent. Elle s'appelle modèle ARIMA saisonnier, ou SARIMA. Elle prévoit chaque mois à partir de deux éléments : les mois qui le précèdent juste avant, et le même mois les années précédentes.

J'ai comparé 12 versions candidates du modèle. La gagnante, notée SARIMA(4,0,4)(3,1,3)[12], avait le meilleur score selon le critère d'information d'Akaike, une mesure classique qui récompense un modèle qui s'ajuste bien et le pénalise s'il est trop compliqué. J'ai ensuite vérifié ses erreurs résiduelles. Elles ne montraient plus aucune structure dans le temps, ce qu'on souhaite voir quand un modèle s'ajuste bien aux données.

Le modèle a prévu la pluie de chaque mois de 2018, 2019 et 2020. En 2018, il plaçait août et septembre à environ 187 mm chacun. En 2019, septembre arrivait en tête avec 214,7 mm, et août à 176,2 mm. En 2020, septembre arrivait de nouveau en tête avec 209,8 mm, suivi d'août à 191,5 mm et de juillet à 179,4 mm.

Chaque année, juillet, août et septembre ressortaient comme les mois les plus pluvieux. Les prévisions pour décembre et janvier étaient nulles ou presque chaque année.

La courbe gamma aide à mettre ces chiffres en perspective. D'après la courbe ajustée, un mois de septembre à 214,7 mm, la prévision pour 2019, serait plus pluvieux qu'environ 83 % des mois humides à Tamale. La prévision d'août 2018, à 186,8 mm, dépasserait environ 77 % d'entre eux. Le modèle s'attendait donc à une fin de saison des pluies abondante, sans être extrême.

Ces trois années sont maintenant passées. J'ai fait ces prévisions en 2018 et je ne les ai pas encore comparées avec la pluie réellement tombée. Cette vérification serait le vrai test du modèle.

## Ce que l'étude ne pouvait pas faire

La courbe gamma ne gère pas un mois sans pluie. C'est pourquoi je ne l'ai ajustée qu'aux mois humides, et une autre loi pourrait couvrir toute l'année.

Les prévisions n'utilisaient que les pluies passées. L'humidité, la température et les grands phénomènes climatiques influencent aussi la saison des pluies, et le modèle n'en savait rien.

Ma règle pour définir un mois humide était simple : je considérais un mois comme humide s'il avait reçu au moins un peu de pluie au cours de chacune des 31 années. Mars, par exemple, n'a jamais été complètement sec, il comptait donc comme humide. C'était important parce que la courbe gamma ne gère pas un mois sans pluie. Ne garder que les mois qui avaient toujours reçu un peu de pluie donnait à la courbe des données qu'elle pouvait traiter. D'autres études placent la barre plus haut, par exemple au moins 102 mm dans le mois.

Les données venaient aussi d'une seule station. Elles décrivent Tamale et ne valent peut-être pas pour le reste du nord.

## Ce que j'ai recommandé

À la fin du mémoire, j'ai recommandé plusieurs étapes suivantes :

- Utiliser le modèle SARIMA pour la planification liée à la pluie à Tamale et le réajuster à mesure que de nouvelles données arrivent, pour qu'il reste exact.
- Construire des modèles qui intègrent d'autres facteurs climatiques, comme l'humidité et la température.
- Utiliser les chaînes de Markov, une méthode qui modélise le passage entre périodes humides et sèches, pour définir plus soigneusement les mois humides et secs.
- Essayer le modèle gamma dans d'autres régions du Ghana, pour voir s'il s'y ajuste aussi bien.
- Comparer SARIMA à d'autres outils de prévision, comme les séries de Fourier et les réseaux de neurones.
- Tester d'autres lois de probabilité capables de gérer les mois sans pluie.

## Sources

- Nde, T. N. (2018). *Gamma distribution modelling and time series analysis and forecasting on rainfall in Tamale Metropolitan Assembly.* BSc thesis, Department of Statistics, University for Development Studies, Ghana.
- Données de pluie : cumuls mensuels du bureau météorologique de Tamale, de 1987 à 2017.
- Amankwa, E. (2014). *Rising temperature and declining rainfall -- A threat to water security in Northern Region of Ghana.* British Journal of Applied Science & Technology, 4(34), 4721–4730.
