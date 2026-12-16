---
title: "Du cosmos à la canopée : ce qu'a trouvé ma thèse de doctorat"
description: "Ma thèse portait sur trois projets à des échelles très différentes, des amas de galaxies aux arbustes du désert et à la neige des montagnes. Une seule question les relie : à quel point peut-on se fier à ce que disent les données ? Cet article présente ma thèse dans les grandes lignes, sans les détails techniques."
---

En décembre 2025, j'ai soutenu ma thèse de doctorat en informatique à l'Université d'État de Boise, et j'ai reçu le diplôme en mai 2026. La professeure Nancy Glenn présidait mon jury, avec pour membres le professeur Alejandro Flores et la professeure Jodi Mead. La thèse s'intitule « From the Cosmos to the Canopy: Quantifying Uncertainty Across Cosmological and Environmental Systems » (Du cosmos à la canopée : quantifier l'incertitude dans les systèmes cosmologiques et environnementaux).

À première vue, les trois projets n'ont rien à voir. L'un pèse des amas de galaxies. Un autre mesure la hauteur des plantes depuis l'espace. Le troisième cartographie la quantité de lumière solaire que renvoie la neige. Tous trois combinent des données de plusieurs sources, utilisent des modèles numériques ou l'apprentissage automatique et s'intéressent à l'incertitude, c'est-à-dire à l'écart possible d'une réponse et à sa cause. Sans cela, il est difficile de se fier à un résultat.

## Projet 1 : des amas de galaxies qui paraissent plus lourds qu'ils ne le sont

Les amas de galaxies sont les plus grands objets tenus ensemble par la gravité. Les astronomes les comptent pour savoir de quoi l'univers est fait, mais cela ne marche que s'ils connaissent la masse de chaque amas.

Les relevés trouvent les amas en comptant leurs galaxies, puis estiment leur masse par le lentillage gravitationnel faible, la légère courbure de la lumière des galaxies situées derrière l'amas. À l'aide de deux simulations numériques de l'univers, j'ai montré que les galaxies alignées sur la ligne de visée gonflent à la fois le nombre de galaxies et le signal de lentillage. Les masses sortent donc de 20 à 50 % trop élevées, et jusqu'à 80 % aux grandes échelles. C'est ainsi la plus grande source d'erreur connue dans la pesée des amas trouvés par leurs galaxies.

La thèse ajoute un résultat. Deux autres erreurs connues, le décentrage (choisir le mauvais centre pour un amas) et la dilution (des galaxies de l'amas qui affaiblissent le signal de lentillage), se comportent comme un amas moins concentré vers son centre. En pratique, les estimations de la concentration des amas auront donc tendance à sortir trop basses.

Ce projet a été publié dans *Physical Review D* en 2026, et il a [son propre article sur ce blog](../galaxy-cluster-mass-selection-bias/) avec tous les détails.

## Projet 2 : mesurer l'armoise depuis l'espace

Les zones arides couvrent environ 40 % des terres émergées et stockent beaucoup de carbone. Leurs plantes sont basses et clairsemées, et le terrain est souvent en pente, ce qui rend la hauteur de la végétation très difficile à mesurer depuis l'espace.

J'ai étudié le bassin versant expérimental de Reynolds Creek, dans le sud-ouest de l'Idaho, avec deux instruments laser de la NASA en orbite :

- **GEDI** (Global Ecosystem Dynamics Investigation), sur la Station spatiale internationale, qui mesure le sol dans des cercles d'environ 25 m de diamètre
- **ICESat-2** (Ice, Cloud, and land Elevation Satellite-2), qui enregistre des photons isolés le long de traces que son produit terre et végétation regroupe en segments de 100 m

J'ai comparé les deux à un lidar aéroporté, des balayages laser depuis un avion qui cartographient le sol avec une précision de 1 m.

**Les instruments s'accordent sur la hauteur.** Après avoir mis les trois jeux de données dans le même système de référence, des tests statistiques à Reynolds Creek et sur un second site près de Twin Falls n'ont trouvé aucune différence significative d'altitude du sol entre les mesures depuis l'espace et depuis l'avion. Là où GEDI et ICESat-2 se recoupaient dans l'espace et dans le temps (à moins de 25 m et de 120 jours), leurs altitudes concordaient presque parfaitement.

**Les instruments spatiaux couvrent mal les pentes.** Les empreintes de GEDI se répartissent plus régulièrement sur le bassin que les traces d'ICESat-2. Malgré cela, aucun des deux n'a saisi toute la gamme des pentes de ce bassin accidenté.

**L'apprentissage automatique prédit bien la hauteur des plantes.** J'ai testé quatre méthodes d'apprentissage automatique qui estiment aussi leur propre incertitude : la forêt aléatoire, le Monte Carlo dropout, les ensembles profonds et AutoDEUQ. Les quatre ont prédit de près les mesures de végétation, avec des corrélations supérieures à 0,9. Les ensembles profonds ont fait le mieux, avec des erreurs typiques d'environ 0,6 à 0,8 m et un R carré d'environ 0,88. Le Monte Carlo dropout a donné les plages d'incertitude les plus larges et les plus prudentes. AutoDEUQ était moins précis, mais ses estimations d'incertitude réagissaient le plus aux conditions locales.

**Plus le terrain est raide, plus les erreurs sont grandes.** Quand j'ai ajouté la pente et la hauteur de la végétation tirées du lidar aéroporté, les erreurs ont augmenté régulièrement avec la pente. Elles étaient en général plus grandes pour ICESat-2 que pour GEDI, ce qui concorde avec la couverture plus régulière et les empreintes plus petites de GEDI. Les erreurs étaient les plus faibles sur les terrains bas et plats, et les plus fortes sur les terrains hauts et raides. Des tests avec différentes tailles d'empreinte ont montré que les 25 m de GEDI et les 100 m d'ICESat-2 fonctionnaient déjà à peu près aussi bien que des tailles plus petites sur ce site.

La leçon pratique est que la pente doit venir de données d'altitude à haute résolution, comme le lidar aéroporté, mesurées juste sous chaque empreinte du laser. Les instruments spatiaux seuls ne saisissent pas assez bien le relief local.

## Projet 3 : des cartes plus nettes de la clarté de la neige

La part de lumière solaire que renvoie une surface s'appelle son albédo. La neige fraîche renvoie environ 92 % de la lumière du soleil. La neige poussiéreuse peut n'en renvoyer que 20 %, si bien qu'elle absorbe plus d'énergie et fond plus vite. Dans le haut bassin du fleuve Colorado, où la fonte des neiges alimente en eau des millions de personnes, bien connaître l'albédo compte pour prévoir quand et à quelle vitesse la neige va fondre.

Le problème est qu'aucun satellite ne donne à la fois un détail fin et un passage fréquent :

- **GOES-R**, un satellite météo en position fixe au-dessus des Amériques, photographie la zone toutes les quelques minutes, mais avec des pixels de 2 km.
- **MODIS** donne des pixels de 500 m environ une fois par jour.
- **Sentinel-2** donne des pixels de 20 m, mais seulement tous les cinq jours environ.

J'ai construit un système en deux étapes avec U-Net, un type de réseau de neurones conçu pour les images, afin de les combiner. La première étape affine l'albédo de GOES-R de 2 km à 500 m, avec MODIS comme cible. La seconde l'affine de 500 m à 20 m, avec Sentinel-2. En chemin, j'ai corrigé les données satellite pour l'angle de vue, les ombres du relief et la confusion entre nuages et neige. J'ai aussi utilisé les images d'une caméra de ciel au sol pour mesurer la couverture nuageuse et aider à distinguer les nuages de la neige. J'ai vérifié les résultats avec des mesures au sol de la campagne de terrain SAIL du département de l'Énergie des États-Unis, près de Crested Butte, au Colorado, qui s'est déroulée de septembre 2021 à juin 2023. J'ai passé l'été 2025 au Lawrence Berkeley National Laboratory à travailler sur ce projet.

Les résultats :

- **La première étape a bien fonctionné.** Entraîné sur des images de septembre 2021 à décembre 2022 et testé sur 2023, le modèle a atteint un R carré de 0,76 avec une erreur (RMSE) de 0,20. Les nuages étaient le principal problème. La précision baissait à mesure que les nuages cachaient une plus grande part de chaque image, et elle culminait à environ 0,80 quand j'acceptais 25 à 30 % de couverture nuageuse.
- **La seconde étape était plus difficile.** Les intervalles de cinq jours de Sentinel-2 laissaient trop peu de données d'entraînement par ciel clair. Le modèle n'est devenu fiable qu'en acceptant jusqu'à 40 % de nuages, avec un R carré de 0,62 et une erreur de 0,16.
- **Les cartes finales sont convaincantes.** Les cartes à 20 m reproduisaient les bords nets de la neige et les détails fins du relief visibles sur Sentinel-2.

Le résultat est une série quotidienne continue de cartes d'albédo détaillées. Elles pourraient alimenter des modèles de fonte et d'hydrologie comme iSnobal, Noah-MP, VIC et SUMMA, qui s'appuient souvent aujourd'hui sur des valeurs d'albédo fixes ou moyennes. Cela pourrait améliorer les prévisions du moment de la fonte, du ruissellement et des apports aux réservoirs. J'ai rendu publics le code et les cartes d'albédo.

## Ce qui relie le tout

Deux leçons traversent les trois projets. D'abord, les erreurs cachées sont plus faciles à traiter quand on simule tout le processus du début à la fin, de la physique jusqu'à ce que l'instrument enregistrerait vraiment, que quand on essaie de les corriger après la mesure. Ensuite, les modèles qui indiquent leur propre incertitude transforment les trous de couverture des données ou une géométrie de capteur peu commode en une erreur mesurable au lieu d'une erreur cachée. Dans le projet sur la végétation, cela m'a permis de voir exactement combien le terrain en pente ajoutait à l'incertitude.

Qu'il s'agisse d'un amas de galaxies, d'un arbuste du désert ou d'un champ de neige, les meilleures réponses viennent de l'association de modèles physiques et d'une science des données rigoureuse, avec une incertitude affichée. Le code des trois projets est disponible sur GitHub.

## Sources

- Nyarko Nde, T. (2026). *From the Cosmos to the Canopy: Quantifying Uncertainty Across Cosmological and Environmental Systems.* Ph.D. dissertation, Computing, Boise State University.
- Nyarko Nde, T., Wu, H.-Y., Cao, S., Kamau, G. M., Tamosiunas, A., To, C.-H. and Zhou, C. (2026). Impact of projection-induced optical selection bias on the weak lensing mass calibration of galaxy clusters. *Physical Review D*, 113, 063559. [https://doi.org/10.1103/h9xq-k9gh](https://doi.org/10.1103/h9xq-k9gh)
