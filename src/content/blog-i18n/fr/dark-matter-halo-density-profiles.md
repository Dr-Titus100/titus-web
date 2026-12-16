---
title: "Mesurer la forme de ce qu'on ne voit pas : les halos de matière noire"
description: "Pour l'examen de synthèse de mon doctorat, j'ai passé en revue la façon dont les scientifiques décrivent les nuages invisibles de matière noire autour des galaxies, et j'ai testé si l'apprentissage automatique pouvait faire ce travail avec des barres d'erreur honnêtes."
---

La plus grande partie de l'univers nous est invisible. Selon le modèle standard de la cosmologie, environ 68 % de l'univers est de l'énergie noire, qui accélère de plus en plus son expansion. Environ 27 % est de la matière noire, qui représente à peu près 85 % de toute la matière. La matière ordinaire, celle des étoiles, des planètes et des êtres humains, n'en fait qu'environ 5 %.

Personne n'a observé directement la matière noire. Nous savons qu'elle est là à cause de sa gravité. Les étoiles situées au bord des galaxies spirales tournent trop vite pour être retenues par la seule matière visible. Les galaxies des amas se déplacent si vite qu'elles se disperseraient sans une masse supplémentaire pour les retenir.

La matière noire se rassemble en immenses amas appelés halos. Les galaxies et les amas de galaxies naissent et vivent à l'intérieur. La densité d'un halo à différentes distances de son centre s'appelle son profil de densité, et elle renferme des indices sur la nature de la matière noire et sur la façon dont les structures cosmiques se sont formées.

En novembre 2022, dans le cadre du doctorat en informatique de l'Université d'État de Boise, j'ai écrit sur ce sujet un mémoire de synthèse pour mon examen de synthèse. Un mémoire de synthèse passe en revue un domaine, recense ses problèmes ouverts et propose des pistes. Le mien s'intitulait « Dark Matter Halo Density Profile Calibration » (Calibrer le profil de densité des halos de matière noire).

## Comment on « voit » un halo

Comme on ne peut pas voir les halos, on les mesure indirectement. La méthode la plus fiable utilise le lentillage gravitationnel faible. Un amas très massif courbe la lumière des galaxies situées derrière lui et étire légèrement leur forme, d'environ 1 %. En mesurant cet étirement sur de nombreuses galaxies d'arrière-plan, les astronomes peuvent reconstituer la répartition de la masse dans l'amas et son halo.

Les scientifiques comparent ensuite ces mesures à des formules qui décrivent la densité d'un halo. Les plus connues sont le profil NFW et le profil d'Einasto, plus un profil plus récent et plus souple appelé DK14. Ils les comparent aussi à des simulations numériques qui suivent des milliards de particules de matière noire au fil de l'évolution de l'univers.

## Ce qu'ont trouvé les études précédentes

J'ai construit la revue autour de quatre articles clés et de la littérature plus large. Quelques points ressortaient.

**Les formules classiques ne suffisent pas.** Plusieurs études ont trouvé que le profil d'Einasto s'ajuste mieux que le NFW, mais les deux s'ajustent mal dans beaucoup de conditions. Une étude a montré que tous deux sous-estimaient la masse des amas. Une raison probable est que les parties intérieure et extérieure d'un halo dépendent de choses différentes. La partie intérieure dépend de la façon dont on définit la limite du halo, tandis que la partie extérieure dépend de la vitesse à laquelle le halo accumule de la matière nouvelle. Une seule formule simple ne peut pas saisir les deux.

**Les halos ont un bord découvert récemment.** Les simulations et, plus récemment, les observations ont révélé une caractéristique appelée rayon de rebond (splashback radius). Il marque le point le plus éloigné qu'atteint la matière en orbite avant de retomber, ce qui en fait une limite plus physique pour un halo que les définitions plus anciennes. Les chercheurs l'ont trouvé à la fois dans les données de lentillage et dans les comptages de galaxies, et les deux méthodes s'accordent sur sa position. Les scientifiques ne le comprennent pourtant pas encore entièrement.

**Les grands relevés donnent des chiffres différents.** Les grands relevés de l'univers, comme WMAP et Planck, divergent sur certaines valeurs cosmologiques de base, et certains de ces écarts sont trop grands pour être ignorés. Des simulations fondées sur des valeurs différentes peuvent donner des profils de halo différents.

## Les problèmes ouverts que j'ai relevés

- **Les petits halos sont difficiles à étudier.** Les estimations de masse par lentillage sont biaisées pour les halos de faible masse, les simulations les résolvent mal et ils sont difficiles à observer. J'ai proposé de combiner de petites simulations très détaillées avec de grandes simulations plus grossières.
- **Les sous-halos reçoivent peu d'attention.** Les halos plus petits à l'intérieur d'un plus grand rendent son profil irrégulier, et l'on ne sait souvent pas quelles particules appartiennent à quel halo.
- **La matière ordinaire compte peut-être plus qu'on ne le pense.** Le gaz et les étoiles influencent clairement les petits halos. S'ils modifient aussi les plus grands, il faudrait revoir les méthodes qui ne supposent que de la matière noire.
- **Les erreurs de mesure sont difficiles à démêler.** J'ai proposé d'utiliser des simulations pour injecter des erreurs connues dans les données et vérifier si les analyses les retrouvent.
- **Les échantillons sont soit petits, soit bruités.** Les simulations détaillées avec la physique du gaz, et les observations sélectionnées par les rayons X ou par l'effet Sunyaev-Zeldovich, couvrent de quelques centaines à environ 1 400 amas. Les échantillons sélectionnés dans le visible atteignent des millions, mais souffrent davantage de problèmes de mesure.

## Essayer l'apprentissage automatique

La seconde partie du mémoire testait une approche nouvelle. J'ai entraîné des réseaux de neurones à prédire les profils de densité des halos directement à partir de données de simulation, avec des barres d'erreur pour chaque prédiction.

Les données venaient de la simulation Buzzard, un ciel synthétique construit pour le Dark Energy Survey. Après nettoyage et équilibrage, elles comptaient 630 458 halos, chacun avec des densités à 18 distances de son centre, soit environ 11,3 millions de points au total. J'ai entraîné sur 80 % et testé sur les 20 % restants, environ 2,2 millions de points.

J'ai utilisé deux méthodes qui permettent à un réseau de neurones de dire à quel point il est sûr de lui :

- **Monte Carlo dropout :** un seul réseau qui éteint au hasard certains de ses neurones à chaque prédiction. En le faisant tourner de nombreuses fois, on obtient un éventail de réponses, et cet éventail devient la barre d'erreur.
- **Ensembles profonds (deep ensembles) :** de nombreuses copies du même réseau, chacune entraînée à partir d'un point de départ aléatoire différent. Leur désaccord devient la barre d'erreur.

Les résultats :

- La plupart des barres d'erreur des deux méthodes contenaient les vraies valeurs, et un test du khi-deux a montré qu'elles étaient réalistes.
- Les ensembles profonds ont donné le meilleur ajustement (le R carré ajusté le plus élevé), mais leur entraînement a pris plus de temps.
- Les deux modèles d'apprentissage automatique ont battu les formules NFW, d'Einasto et DK14, mesurés par l'erreur quadratique moyenne. Parmi les formules, DK14 s'en sortait le mieux.

À ma connaissance à l'époque, c'était la première utilisation de l'apprentissage profond pour prédire les profils de densité des halos de matière noire. J'ai partagé le code et les notebooks dans un dépôt GitHub public.

## Pourquoi c'est important

Les nouveaux télescopes donnent aux astronomes bien plus de données qu'auparavant. Quand j'ai écrit le mémoire, le télescope spatial James Webb venait d'être lancé, et l'observatoire Vera C. Rubin au Chili et le télescope spatial Nancy Grace Roman de la NASA étaient en préparation. Transformer ces données en réponses sur la matière noire demande des modèles de halos précis et honnêtes sur leur incertitude. Cette revue a fixé la direction de ma thèse, qui a ensuite étudié une source importante de biais dans la pesée des amas de galaxies.

## Sources

- Nde, T. N. (2022). *Dark Matter Halo Density Profile Calibration.* Ph.D. comprehensive exam synthesis paper, Computing Ph.D. program, Boise State University.
- Diemer, B. and Kravtsov, A. V. (2014). Dependence of the outer density profiles of halos on their mass accretion rate. *The Astrophysical Journal*, 789, 1.
- Shin, T. et al. (2021). The mass and galaxy distribution around SZ-selected clusters. *Monthly Notices of the Royal Astronomical Society*, 507, 5758.
- Diemer, B. (2022). A dynamics-based density profile for dark haloes. I. Algorithm and basic results. *Monthly Notices of the Royal Astronomical Society*, 513, 573.
- Henson, M. A. et al. (2017). The impact of baryons on massive galaxy clusters: halo structure and cluster mass estimates. *Monthly Notices of the Royal Astronomical Society*, 465, 3361.
