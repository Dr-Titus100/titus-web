---
title: "Pourquoi les amas de galaxies peuvent paraître plus lourds qu'ils ne le sont"
description: "Dans un article paru dans Physical Review D en 2026, mes coauteurs et moi avons mesuré comment un effet de sélection caché pousse les astronomes à surestimer de 20 à 50 % la masse des amas de galaxies."
---

Les amas de galaxies sont les plus grands objets de l'univers tenus ensemble par la gravité. Un grand amas contient des centaines ou des milliers de galaxies, du gaz chaud et une quantité bien plus grande de matière noire invisible. Compter combien d'amas de chaque masse existent à différentes époques de l'histoire cosmique est l'une des meilleures façons de mesurer de quoi l'univers est fait. Ce comptage est sensible à la quantité totale de matière, à la façon dont elle forme des grumeaux et à la nature de l'énergie noire.

La méthode ne marche que si l'on connaît précisément la masse de chaque amas. Or on ne peut pas peser un amas directement. Cet article porte sur l'une des raisons pour lesquelles ces pesées se trompent.

L'article, « Impact of projection-induced optical selection bias on the weak lensing mass calibration of galaxy clusters » (L'effet du biais de sélection optique dû à la projection sur l'étalonnage de la masse des amas de galaxies par lentillage faible), est paru dans *Physical Review D* en mars 2026. Je l'ai écrit avec Hao-Yi Wu, Shulei Cao, Gladys Muthoni Kamau, Andrius Tamosiunas, Chun-Hao To et Conghao Zhou. Il forme aussi le premier chapitre de ma thèse.

## Comment les astronomes trouvent et pèsent les amas

Les grands relevés du ciel, comme le Dark Energy Survey, trouvent les amas en cherchant des rassemblements de galaxies. Chaque amas reçoit un nombre appelé richesse, qui indique à peu près combien de galaxies lui appartiennent. Les amas les plus riches ont tendance à être les plus lourds.

Pour passer de la richesse à la masse, les astronomes utilisent le lentillage gravitationnel faible. La gravité d'un amas courbe la lumière des galaxies situées derrière lui et déforme légèrement leur forme. Plus la déformation est forte, plus l'amas est massif. En moyennant le signal de lentillage sur de nombreux amas de richesse semblable, les astronomes étalonnent le lien entre richesse et masse.

## Le problème : regarder à travers une foule

Imaginez que vous regardez le long d'une grande avenue, la nuit. Les lumières de bâtiments très éloignés les uns des autres peuvent s'aligner et ressembler à un seul groupe brillant. Il se passe la même chose dans le ciel. Un relevé ne peut pas mesurer précisément la distance des galaxies, si bien que des galaxies situées devant ou derrière un amas, sur la même ligne de visée, peuvent être comptées comme ses membres. L'amas paraît alors plus riche qu'il ne l'est.

Voici le piège. Cette même matière en trop sur la ligne de visée s'ajoute aussi au signal de lentillage, car le lentillage réagit à toute la masse présente sur le trajet de la lumière. Un amas qui se trouve sur une ligne de visée encombrée reçoit donc en même temps un coup de pouce sur sa richesse et un autre sur son signal de lentillage. Les amas peuvent aussi avoir une forme allongée, comme un ballon de rugby, et un amas pointé vers nous montre le même double effet.

Il y a un second effet. Les petits amas sont beaucoup plus nombreux que les grands. Quand on prend tous les amas d'une certaine plage de richesse, l'échantillon contient donc beaucoup de petits amas dont la richesse a été gonflée, et seulement quelques grands amas dont la richesse est sortie basse. Autrement dit, quand on sélectionne tous les amas qui semblent avoir un certain nombre de galaxies, on obtient beaucoup de petits amas qui ne paraissent aussi gros qu'à cause de galaxies comptées par erreur. On obtient aussi quelques vrais grands amas qui paraissent plus petits qu'ils ne le sont. Au total, les amas sélectionnés par leur richesse montrent un signal de lentillage moyen plus fort que celui que produirait leur vraie masse. Quand les astronomes convertissent ce signal en masse, la masse sort trop élevée.

## Ce que nous avons fait

Nous avons utilisé deux simulations numériques indépendantes de l'univers, construites de deux façons différentes :

- **MiniUchuu :** une simulation qui utilise la masse de chaque amas de matière noire pour décider combien de galaxies il doit contenir. Nous avons ensuite compté les galaxies dans un long cylindre le long de la ligne de visée, pour imiter le flou sur les distances d'un relevé.
- **Cardinal :** un ciel synthétique détaillé conçu pour le Dark Energy Survey, qui couvre environ 5 000 degrés carrés. Ses galaxies ont des couleurs réalistes, ce qui nous a permis de lancer redMaPPer, l'outil de recherche d'amas qu'utilise vraiment le relevé.

Dans les deux, nous connaissions la vraie masse de chaque amas. Nous avons réparti les amas en quatre plages de richesse, calculé leurs signaux de lentillage, puis fait une mesure de masse fictive comme le ferait un vrai relevé, avec les incertitudes attendues pour la première année de données du Dark Energy Survey. La comparaison entre la masse mesurée et la vraie masse a montré la taille du biais.

## Ce que nous avons trouvé

- **MiniUchuu :** les masses sortaient environ 25 % trop élevées aux petites échelles (à moins d'environ 3 millions de parsecs du centre de l'amas) et environ 50 % trop élevées aux grandes échelles. En combinant toutes les échelles, on obtenait environ 25 %, et le biais variait à peine avec la richesse.
- **Cardinal :** les masses sortaient de 20 à 40 % trop élevées aux petites échelles et de 20 à 80 % aux grandes échelles, soit de 20 à 50 % toutes échelles combinées. Le pire cas, environ 80 %, venait des amas les moins riches et les plus lointains, là où les estimations de distance sont les plus floues.

Les deux simulations ne donnaient pas la même ampleur, parce qu'elles modélisent les galaxies et trouvent les amas différemment. Elles s'accordaient sur l'essentiel.

À titre de comparaison, une étude d'environ 1 000 amas trouvés avec le South Pole Telescope, qui repère les amas par leur gaz chaud et évite ainsi ce problème, a montré que les autres sources d'erreur connues déplacent les masses de lentillage d'environ 5 à 10 %, et de 16 % au plus. Le biais de sélection que nous avons mesuré est plusieurs fois plus grand. C'est la source d'erreur connue la plus préjudiciable pour la pesée des amas trouvés par leurs galaxies.

Notre configuration MiniUchuu sous-estime peut-être même le problème. Pour imiter le flou sur les distances, nous avons compté les galaxies dans une fenêtre d'environ 140 millions d'années-lumière de profondeur (30 h⁻¹ mégaparsecs comobiles). Des études récentes suggèrent que le flou réel va plus loin.

## Ce qu'on peut faire

On ne peut pas ignorer ce biais, mais on peut le traiter. Nous avons discuté plusieurs approches :

- **De meilleures distances.** Les mesures spectroscopiques donnent des distances précises pour les galaxies membres et aident à séparer les vrais membres des galaxies qui ne sont alignées que par hasard.
- **Plus d'un type de données.** Comparer les amas trouvés par leurs galaxies avec ceux trouvés par leur gaz chaud, en rayons X ou en micro-ondes, peut révéler la taille du biais.
- **L'auto-étalonnage.** Combiner le lentillage avec la façon dont les amas et les galaxies se regroupent les uns autour des autres permet de mesurer le biais à partir des données.
- **La modélisation directe.** Faire tourner des simulations qui imitent tout le relevé, de la composition de l'univers jusqu'aux mesures finales, intègre le biais au modèle dès le départ. C'est pour nous la voie la plus prometteuse, parce que la taille du biais dépend du modèle de galaxies, de l'outil de recherche d'amas et des échelles utilisées.

C'est important parce que les prochains relevés, comme le Legacy Survey of Space and Time de l'observatoire Vera C. Rubin, Euclid et le télescope spatial Roman, trouveront bien plus d'amas que jamais. Avec autant d'amas, le bruit aléatoire diminue, et des biais comme celui-ci deviennent la principale limite de ce que l'on peut apprendre.

Le supercalculateur Borah de l'Université d'État de Boise a fourni une grande partie de la puissance de calcul de ce travail.

## Sources

- Nyarko Nde, T., Wu, H.-Y., Cao, S., Kamau, G. M., Tamosiunas, A., To, C.-H. and Zhou, C. (2026). Impact of projection-induced optical selection bias on the weak lensing mass calibration of galaxy clusters. *Physical Review D*, 113, 063559. [https://doi.org/10.1103/h9xq-k9gh](https://doi.org/10.1103/h9xq-k9gh)
