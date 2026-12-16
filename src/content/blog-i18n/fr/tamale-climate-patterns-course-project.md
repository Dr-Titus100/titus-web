---
title: "Les rythmes cachés de 51 ans de climat à Tamale"
description: "Pour un cours de méthodes de recherche pendant mon master, j'ai utilisé quatre outils statistiques pour chercher des régularités dans la pluie et la température de Tamale de 1960 à 2010."
---

En février 2020, pendant mon master à l'African Institute for Mathematical Sciences (AIMS) de Kigali, au Rwanda, j'ai terminé un projet pour le cours de méthodes de recherche. J'ai choisi Tamale, la capitale de la région du Nord du Ghana et la ville qu'avait aussi étudiée mon mémoire de licence. Tamale a une seule saison des pluies par an, et la plupart de ses agriculteurs en dépendent.

Les données venaient de la Climatic Research Unit (CRU) de l'Université d'East Anglia, qui publie des relevés climatiques mensuels sur une grille couvrant les terres du globe. J'ai utilisé les relevés de Tamale de janvier 1960 à décembre 2010 et fait toute l'analyse avec R. Dans ces données, septembre était le mois le plus pluvieux, avec une moyenne de 221,0 mm de pluie.

Le projet comptait quatre parties. Chacune posait une question différente aux mêmes données.

## 1. Quelles mesures du climat varient ensemble ?

La classification hiérarchique regroupe ce qui se ressemble. Je l'ai appliquée à neuf mesures climatiques de septembre, dont la pluie, le nombre de jours de pluie, la couverture nuageuse, les températures moyenne, minimale et maximale, l'amplitude thermique journalière, la vapeur d'eau et l'évapotranspiration potentielle (la quantité d'eau que l'air pourrait tirer du sol et des plantes).

J'ai essayé trois méthodes de regroupement courantes, appelées lien simple, lien moyen et méthode de Ward. Les deux premières ont donné la même réponse, avec deux groupes :

- **Groupe humide :** la pluie, les jours de pluie et la couverture nuageuse
- **Groupe chaud :** toutes les mesures de température, la vapeur d'eau et l'évapotranspiration

Les deux groupes ont un sens physique. Plus de nuages apportent plus de pluie et plus de jours de pluie, et dans l'air la température, l'humidité et l'évaporation s'entraînent mutuellement. La méthode de Ward a gardé le groupe humide, mais a coupé le groupe chaud en deux. Elle a mis l'évapotranspiration avec l'amplitude thermique journalière, ce qui se comprend aussi, car un plus grand écart entre les températures du jour et de la nuit rend l'air plus avide d'humidité.

## 2. Quelles années sortaient de l'ordinaire ?

J'ai aussi regroupé les années selon la ressemblance de leurs mois de septembre. Là, les trois méthodes ont divergé de façon instructive. Le lien simple signale vite les cas étranges, et il a classé septembre 1989 comme valeur aberrante à tous les niveaux. Le lien moyen a plutôt signalé 1975. La méthode de Ward n'a signalé aucune valeur aberrante. Chaque méthode est construite différemment, ce qui change sa facilité à repérer une année inhabituelle.

## 3. Quels processus cachés font le climat ?

L'analyse en composantes principales (ACP) prend de nombreuses mesures liées et trouve quelques schémas sous-jacents qui expliquent l'essentiel de la variation. Je me suis fixé l'objectif de garder assez de schémas pour expliquer au moins 80 % de la variation. Les trois premières composantes principales y sont parvenues, avec 84 % à elles trois (46 %, 23 % et 16 %).

Chaque schéma avait un sens physique clair :

- **Schéma 1, la chaleur :** quand il est fort, les températures, la vapeur d'eau et l'évapotranspiration augmentent.
- **Schéma 2, la pluie :** quand il est fort, la pluie et les jours de pluie augmentent et l'écart entre les températures du jour et de la nuit se réduit. Un sol mouillé garde des nuits plus chaudes et des journées plus fraîches.
- **Schéma 3, les nuages :** quand il est fort, la couverture nuageuse augmente et l'évapotranspiration baisse, car un air déjà chargé d'humidité forme des nuages et absorbe moins d'eau.

Ces schémas correspondaient aux groupes de la classification. Le schéma 2 atteignait son maximum en septembre 1989, ce qui aide à comprendre pourquoi le lien simple isolait sans cesse cette année-là. J'ai aussi essayé de faire pivoter les schémas, une étape classique qui répartit plus également la variation expliquée. La part du premier schéma a baissé d'environ 8 points, mais les mêmes mesures restaient liées aux mêmes schémas, si bien que l'interprétation tenait.

## 4. Quels cycles traversent les données ?

Pour la dernière partie, j'ai utilisé tous les mois, et plus seulement septembre, et j'ai étudié la pluie et la température comme des séries temporelles.

**Pas de tendance nette à long terme.** Une droite ajustée sur 51 ans de pluie et de température était presque plate. Je l'ai jugé à l'œil seulement, sans test de tendance formel, donc c'est une vérification grossière.

**Un fort rythme annuel.** Chaque mois était fortement lié au même mois un an et deux ans plus tôt, ce qui est la signature chiffrée d'un climat saisonnier.

**La pluie rafraîchit le mois où elle tombe.** Au cours d'un même mois, la pluie et la température variaient en sens opposé (une corrélation de −0,49). Les deux séries avaient aussi une forte corrélation croisée avec des décalages d'environ cinq et sept mois (c'est-à-dire quand on décale une série d'autant de mois par rapport à l'autre). J'y ai vu un indice de la durée de chaque saison. Tamale passe de la saison sèche à la saison des pluies en sept mois environ, et de la saison des pluies à la saison sèche en cinq mois environ.

**Un cycle principal et deux plus petits.** L'analyse spectrale décompose une série en ses cycles réguliers. La pluie comme la température avaient un cycle dominant de 12 mois, plus des cycles plus petits de six et de quatre mois. Une moyenne mobile sur six mois a lissé les petits cycles et n'a laissé que le cycle annuel. Le cycle de six mois était plus fort pour la température que pour la pluie.

**Le cycle annuel ne s'est jamais éteint.** L'analyse en ondelettes montre comment les cycles évoluent dans le temps. Elle a confirmé que le cycle annuel était actif chaque année de 1960 à 2010. J'ai comparé deux types d'ondelettes, Morlet et Paul. L'ondelette de Paul réagissait beaucoup plus aux perturbations brèves.

**La pluie mène et la température suit.** Un graphique de cohérence en ondelettes montrait la pluie et la température en opposition de phase sur le cycle d'un à deux ans, la pluie étant en partie en avance. Cela correspond à ce que vivent les habitants de Tamale. Les mois de pluie apportent un temps plus frais, et les mois secs de l'harmattan apportent la chaleur.

## Ce que j'en ai retenu

Les quatre méthodes racontaient une histoire cohérente. Le climat de Tamale obéit à un cycle annuel fort et régulier où la pluie et la chaleur se relaient. Le projet a aussi été une bonne leçon de méthode. Des outils différents peuvent diverger sur des détails, comme l'année qui compte comme inhabituelle, et les raisons de ce désaccord sont souvent instructives.

Le projet a ses limites. Les données de la CRU viennent d'un modèle sur grille construit à partir de relevés de stations, si bien qu'elles lissent les détails locaux. La classification et l'ACP n'utilisaient que septembre. Et la vérification de la tendance était visuelle. Mon mémoire de licence étudiait la pluie à Tamale avec des tests de tendance formels et des données de stations, et il est aussi [présenté sur ce blog, en anglais](../../../blog/what-31-years-of-rain-records-say-about-tamale/).

## Sources

- Nde, T. N. (2020). *Research Methods, Assignment RM2: Cluster analysis, principal component analysis and time series analysis of climate data for Tamale, Ghana.* Course project, African Institute for Mathematical Sciences, Rwanda.
- Climatic Research Unit, University of East Anglia: [CRU TS 4.03 gridded climate data](https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.03/), accessed January 20, 2020.
