---
title: "L'apprentissage automatique peut-il juger un emprunteur sans historique de crédit ?"
description: "Dans un article publié en 2021, mes coauteurs et moi avons montré que des outils courants d'apprentissage automatique peuvent classer les emprunteurs de microcrédit en groupes de risque à partir de données simples comme l'âge, le montant du prêt et le taux d'intérêt."
---

Dans beaucoup de pays, quand vous demandez un prêt, le prêteur consulte votre historique de crédit. Un bureau de crédit garde la trace de vos prêts passés et indique si vous les avez remboursés. Un rapport de la Banque mondiale de 2017 a montré que près d'un tiers des adultes dans le monde n'avaient pas de compte bancaire. Beaucoup d'entre eux empruntent auprès d'institutions de microfinance, et la plupart n'ont aucun historique de crédit. Le prêteur en est réduit à deviner qui remboursera, ce qui rend difficile un prix équitable.

Notre article, « A Machine Learning Approach for Micro-Credit Scoring », se demandait si l'apprentissage automatique pouvait combler ce manque. Je l'ai écrit avec Apostolos Ampountolas, de l'Université Brunel de Londres, Paresh Date, également de Brunel, et Corina Constantinescu, de l'Université de Liverpool. La revue *Risks* l'a publié en mars 2021. Cette recherche est issue de mon mémoire de master à AIMS Rwanda.

## Les données

Innovative Microfinance Limited, un organisme de microcrédit au Ghana, nous a transmis les dossiers des prêts accordés de janvier 2012 à juillet 2018, une période où l'économie et la vie politique du Ghana étaient stables. L'extrait couvrait 4 450 clients. Nous avons retiré 46 lignes qui avaient trop de valeurs manquantes.

Nous avons utilisé sept informations sur chaque prêt :

- l'âge, le sexe et la situation familiale de l'emprunteur
- le montant du prêt (nous avons pris son logarithme pour atténuer l'écart très important entre les montants)
- si l'emprunteur remboursait chaque semaine ou chaque mois
- le taux d'intérêt, converti en taux annuel pour comparer des prêts de durées différentes
- le nombre de remboursements nécessaires pour solder le prêt

Nous avons réparti les emprunteurs en trois groupes de risque selon leur retard :

- **Bon :** aucun retard, ou moins de 30 jours de retard
- **Moyen :** entre 30 et 91 jours de retard
- **Mauvais :** plus de 91 jours de retard

## Un jeu de données déséquilibré

Environ 84 % des emprunteurs se trouvaient dans le groupe mauvais. Cela crée un piège. Un modèle peut obtenir un bon score en prédisant « mauvais » pour tout le monde, sans rien apprendre d'utile. Pour l'éviter, nous avons utilisé une technique appelée SMOTENC, qui crée des exemples synthétiques réalistes des groupes les plus petits. Après rééquilibrage, le groupe le plus grand représentait environ 36 % des données. Nous avons ensuite entraîné chaque modèle sur 80 % des données et l'avons testé sur les 20 % restants, que les modèles n'avaient jamais vus pendant l'entraînement.

## Quels modèles ont le mieux fonctionné

Nous avons testé sept modèles. Voici à quelle fréquence chacun a placé un emprunteur dans le bon groupe sur les données de test :

| Modèle | Exactitude |
| --- | --- |
| AdaBoost | 81,2 % |
| XGBoost | 81,0 % |
| Forêt aléatoire | 80,8 % |
| Arbres extrêmes | 79,8 % |
| Arbre de décision | 78,5 % |
| k plus proches voisins | 77,8 % |
| Perceptron multicouche | 71,6 % |

Les trois premiers sont des méthodes d'ensemble. Chacune combine de nombreux arbres de décision simples et les fait voter. Ils ont terminé à moins de 0,4 point de pourcentage les uns des autres, donc n'importe lequel ferait l'affaire. Le perceptron multicouche, un réseau de neurones, est arrivé dernier, et lui ajouter des couches ou des nœuds ne l'a pas amélioré.

La plupart des erreurs se sont produites entre les groupes bon et moyen. La frontière entre un emprunteur qui a quelques semaines de retard et un autre qui a un mois de retard est floue, donc c'est logique. Les modèles étaient les plus fiables pour le groupe mauvais. Par exemple, quand XGBoost classait un emprunteur comme mauvais, il avait raison 94 % du temps.

## Ce qui prédit le défaut de paiement

Nous avons mesuré l'utilité de chaque information pour les modèles en la mélangeant au hasard et en regardant de combien l'exactitude baissait. Pour les trois meilleurs modèles, les trois prédicteurs les plus utiles étaient :

1. l'âge de l'emprunteur
2. le montant du prêt
3. le taux d'intérêt annuel

Le résultat sur le taux d'intérêt rejoint des travaux antérieurs selon lesquels des taux très élevés poussent les emprunteurs de microfinance au défaut de paiement. Le sexe était l'information la moins utile, très probablement parce que presque tous les emprunteurs étaient des femmes. Cela correspond à ce que montrent les études sur la microfinance dans le monde, où environ trois clients sur quatre sont des femmes. Les variables numériques, comme l'âge et le montant, comptaient davantage que les variables catégorielles, comme la situation familiale.

Le nombre de remboursements comptait aussi, ce qui concorde avec [mon mémoire de master](../masters-thesis-microfinance-credit-risk/). J'y avais constaté que les défauts sur ces prêts augmentaient fortement après environ six mois.

## Pourquoi c'est important

Ces modèles sont gratuits, bien connus et peu coûteux à faire tourner. Un petit prêteur dans un pays en développement pourrait s'en servir pour évaluer de nouveaux emprunteurs sans bureau de crédit, avec des informations qu'il recueille déjà. Le découpage en trois groupes aide aussi les prêteurs en pratique. Ils peuvent accepter le groupe bon, refuser le groupe mauvais et examiner de plus près les emprunteurs du groupe moyen.

## Limites et prochaines étapes

Les données venaient d'un seul prêteur dans un seul pays pendant une période économique calme, donc les résultats exacts ne se retrouveront peut-être pas ailleurs. Les modèles prennent aussi un instantané. Ils ne prédisent pas combien de temps un emprunteur restera dans un groupe de risque avant de passer à un autre. Pour la suite, nous prévoyions d'étudier des taux de prêt équitables, d'ajouter des facteurs économiques comme l'inflation et le chômage et d'analyser l'effet de chocs économiques comme la pandémie de COVID-19.

## Sources

- Ampountolas, A., Nyarko Nde, T., Date, P. and Constantinescu, C. (2021). A Machine Learning Approach for Micro-Credit Scoring. *Risks*, 9(3), 50. [https://doi.org/10.3390/risks9030050](https://doi.org/10.3390/risks9030050)
