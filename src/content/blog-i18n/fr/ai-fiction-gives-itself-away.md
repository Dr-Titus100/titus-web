---
title: "La fiction écrite par l'IA se trahit par ses histoires"
description: "Une étude portant sur 61 608 récits a montré que les choix d'une histoire, comme sa fin ou le personnage qui fait avancer l'intrigue, distinguent la fiction de l'IA de la fiction humaine, même après qu'un modèle d'IA a poli la prose."
---

La plupart des conseils pour repérer un texte écrit par l'IA portent sur les mots. En anglais, cela veut dire « delve », « tapestry », les tirets cadratins ou la formule « It's not X, it's Y ». Une nouvelle étude pose une question plus difficile. Si l'on ignore complètement la formulation et qu'on ne regarde que les choix d'une histoire (qui fait avancer l'intrigue, comment le temps passe, comment elle se termine), peut-on encore distinguer un récit humain d'un récit écrit par l'IA ?

La plupart du temps, oui. L'étude, StoryScope, est l'œuvre de chercheurs de l'Université du Maryland et de Google DeepMind : Jenna Russell, Rishanth Rajendhran, Chau Minh Pham, Mohit Iyyer et John Wieting. L'article a été présenté à COLM 2026, une conférence sur les modèles de langage ([arXiv 2604.03136](https://arxiv.org/abs/2604.03136)). Voici ce qu'ils ont fait, ce qu'ils ont trouvé et ce que cela signifie pour quiconque écrit ou corrige avec l'IA. Tous les chiffres qui suivent viennent de l'article.

## Pourquoi c'est important maintenant

La fiction écrite par l'IA a déjà atteint les lecteurs. En mars 2026, l'éditeur Hachette a retiré le roman d'horreur *Shy Girl* après qu'on l'a signalé comme généré à environ 78 % par l'IA. L'article le présente comme le premier roman publié commercialement à être annulé pour des soupçons d'usage de l'IA. Sur un échantillon de 14 000 romans autoédités sur Amazon, la société de détection Pangram en a signalé près de 20 % comme largement générés par l'IA, soit 41 % de plus que l'année précédente.

La plupart des détecteurs d'IA regardent des indices de surface, comme le choix des mots et la structure des phrases. Ces indices changent chaque fois que les modèles changent, et une retouche rapide peut les effacer. L'équipe de StoryScope voulait savoir si les choix plus profonds d'une histoire laissent leurs propres indices.

## Comment l'étude a fonctionné

**Six versions de chaque récit.** L'équipe est partie de 10 272 nouvelles écrites par des personnes et publiées dans des livres. Pour chaque nouvelle, un modèle d'IA a écrit une courte consigne décrivant son idée de départ. Cinq modèles d'IA ont ensuite écrit leur propre récit à partir de chaque consigne : Claude, GPT, Gemini, DeepSeek et Kimi. Avec l'original humain, cela donnait six versions de chaque récit, 61 608 récits au total, d'environ 4 750 mots chacun en moyenne.

**Retirer la formulation.** Ensuite, un modèle d'IA a transformé chaque récit en un résumé structuré couvrant dix aspects de la narration, comme les personnages, les relations, l'intrigue, le décor, le temps et le point de vue. Le résumé gardait ce qui se passe dans l'histoire et laissait de côté la façon dont c'est écrit. L'équipe a ainsi pu comparer les choix narratifs sans que le style vienne brouiller les résultats.

**Rédiger une grille de questions.** Un modèle d'IA a comparé côte à côte les six versions de 100 récits et noté leurs différences. À partir de ces notes, il a rédigé des questions sur les choix narratifs, et l'équipe a réduit la liste à 304. Un exemple : « Avec quelle netteté l'histoire formule-t-elle ses thèmes ou sa morale ? », avec une réponse sur une échelle de 1 à 5. Un modèle d'IA a répondu à toutes les questions pour tous les récits. Ses réponses restaient cohérentes d'une exécution à l'autre et concordaient de près avec celles de vérificateurs humains.

**Entraîner un détecteur.** Enfin, l'équipe a entraîné un détecteur sur la plupart des récits et l'a testé sur des récits qu'il n'avait jamais vus. Pour les tests principaux, elle a retiré toutes les questions sur le style d'écriture, afin que le détecteur ne puisse juger que les choix narratifs. Elle a aussi retenu 30 caractéristiques « centrales » qui séparent les récits humains des cinq modèles d'IA, et 75 caractéristiques « d'empreinte » qui désignent un modèle d'IA en particulier.

## Ce qu'ils ont trouvé

L'article mesure la détection avec un score appelé macro-F1. Il va de 0 à 100, où 100 signifie que le détecteur a bien classé tous les récits.

**Les choix narratifs suffisent à trahir l'IA.** Sans aucune information de style, le détecteur a obtenu 93,2 pour distinguer les récits humains des récits d'IA. L'ajout du style l'a fait monter à 96,0. Les choix narratifs portent donc à eux seuls environ 97 % du signal. Les 30 caractéristiques centrales seules ont obtenu 84,8.

**La longueur n'explique rien.** Quand l'équipe a aligné la longueur des récits d'IA sur celle des récits humains, le score est resté à 93,2.

**Polir la prose ne cache rien.** C'est le résultat que je trouve le plus utile. L'équipe a pris 278 récits écrits par Gemini et a demandé à Gemini de les réviser avec LAMP, une méthode de correction construite à partir d'exemples d'écrivains professionnels. LAMP vise sept types de défauts de l'écriture d'IA, comme les clichés, les explications répétées et la prose trop fleurie. Avant la correction, le détecteur obtenait 95,5 sur ces récits. Après, il a obtenu 93,9. Les récits polis étaient presque aussi faciles à repérer parce que, selon les mots de l'article, corriger la prose « ne modifie pas les choix narratifs structurels » sur lesquels s'appuie le détecteur.

**Les outils qui lisent les phrases font encore mieux.** Les détecteurs entraînés sur le texte réel ont obtenu entre 99,7 et 99,9. Binoculars, un détecteur qui n'a pas été entraîné sur ces récits, n'a obtenu que 55,9. La force de StoryScope est de pouvoir s'expliquer. Chacune de ses décisions renvoie à un choix narratif précis, et ces choix devraient tenir plus longtemps que les indices de surface à mesure que les modèles d'IA changent.

## En quoi les récits d'IA diffèrent des récits humains

Les 30 caractéristiques centrales se regroupent en quelques tendances nettes.

**L'IA explique la leçon.** Dans 77 % des récits d'IA, le narrateur énonce le thème de l'histoire, contre 52 % des récits humains. Un récit sur le deuil se termine souvent par le narrateur qui dit ce que le personnage a appris. Les personnages des récits d'IA débattent plus souvent de grandes questions philosophiques (59 % contre 34 %), et quand l'IA fait allusion à une autre œuvre, elle reste en général vague (72 % contre 50 %). Selon les auteurs, l'IA « énonce le sens au lieu de faire confiance au lecteur pour le déduire ».

**Les écrivains humains font plus de détours.** Les récits d'IA vont en ligne droite de la cause à l'effet. Ils se terminent souvent parce que le personnage principal fait un choix (69 % contre 46 %), et souvent sur un personnage qui atteint une forme de compréhension ou d'acceptation intérieure (47 % contre 27 %). La plupart des récits d'IA n'ont aucune intrigue secondaire (79 %, contre 57 % des récits humains). Les écrivains humains utilisent davantage les retours en arrière, les sauts dans le temps et les récits racontés dans le désordre, et ils acceptent plus volontiers une fin ouverte. L'exemple de l'article : un roman policier écrit par une personne pourrait s'ouvrir sur les funérailles et remonter des décennies en arrière, alors qu'une IA le raconte dans l'ordre, du premier indice à la grande révélation.

**L'IA décrit le corps et les sens.** L'IA montre les émotions par des sensations physiques bien plus souvent (81 % contre 38 %). Là où une personne écrirait qu'un personnage « a eu peur », l'IA écrit une poitrine qui se serre, une sueur froide et une lampe qui faiblit. Les écrivains humains nomment le sentiment directement dans 29 % des cas, contre 8 % pour l'IA. L'IA recourt aussi davantage à l'odorat (82 % contre 57 %) et à une météo ou à des pièces qui reflètent l'humeur d'un personnage.

**Les écrivains humains parlent du monde réel.** Les gens citent des livres et des auteurs précis presque deux fois plus souvent (47 % contre 24 %). L'IA évite en général de nommer de vraies marques, de vrais lieux ou de vraies œuvres. Les gens brisent aussi plus souvent le quatrième mur (67 % contre 39 %) et s'adressent plus souvent directement au lecteur (28 % contre 7 %). Comme le disent les auteurs, l'IA « écrit comme si personne ne regardait ».

**Les récits humains sont plus variés.** Ils passent par plus de lieux, utilisent plus de dialogue, rattachent plus d'intrigues secondaires au thème (42 % contre 21 %) et donnent plus souvent à leurs personnages principaux une morale ambiguë (59 % contre 38 %).

## Les récits d'IA finissent tous au même endroit

Les chercheurs ont placé chaque récit sur une carte selon ses choix narratifs. Les récits des cinq modèles d'IA se regroupaient dans une zone serrée, et les récits humains se tenaient à l'écart. Même le modèle d'IA le plus proche de l'écriture humaine était plus loin des récits humains que les deux modèles d'IA les plus différents ne l'étaient l'un de l'autre.

Les récits humains étaient aussi plus originaux. Environ un quart d'entre eux (24,7 %) figuraient parmi les 10 % de récits les plus rares, contre 7,1 % des récits d'IA. Quand l'équipe a comparé les six versions écrites à partir de la même consigne, la version humaine était la plus originale dans 57,8 % des cas. Par le seul hasard, cela arriverait une fois sur six (16,7 %).

## Chaque modèle d'IA a ses habitudes

Distinguer les six sources est plus difficile. Avec les seuls choix narratifs, le détecteur a obtenu 68,4 pour dire laquelle des six avait écrit un récit, et 77,3 avec le style en plus. Un tirage au hasard obtiendrait environ 16,7. Les récits humains étaient les plus faciles à repérer, suivis de Claude et de GPT. Gemini, DeepSeek et Kimi étaient souvent confondus entre eux, et la confusion la plus fréquente portait sur Gemini et DeepSeek.

L'article décrit les habitudes de chaque modèle :

- **Claude garde son calme.** C'est celui qui se distingue le plus des cinq. Ses récits créent le moins de tension, sa voix narrative est la plus égale, et il suit les traditions narratives plus qu'il ne les bouscule (62 % de ses récits, contre 39 % à 56 % pour les autres). Il aime les épilogues, évite les scènes de rêve et préfère les fins paisibles.
- **GPT aime les commérages.** Il se sert des ragots et des rumeurs pour faire avancer l'intrigue plus que les autres (64 % contre 44 % à 55 %). Il raconte souvent une histoire comme un regard en arrière sur des événements survenus des années ou des décennies plus tôt, et il écrit des distributions nombreuses comme le font les gens. Il déjoue aussi les attentes plus que les autres modèles (41 % contre 27 % à 36 %) et laisse les réconciliations en suspens.
- **Gemini, DeepSeek et Kimi sont des « triplés »,** mais chacun a ses manies. DeepSeek révèle tôt des éléments de contexte importants que les autres gardent pour plus tard. Gemini écrit les fins les plus nettes, avec de longs dénouements, et les décors les plus sombres (88 % qualifiés de lugubres et oppressants). Kimi a le moins de manies et se situe au milieu du groupe des IA.

## Ce que cela signifie pour les écrivains et les correcteurs

L'étude porte sur la détection, mais ses résultats servent de liste de vérification pour corriger. Si un brouillon est parti de l'IA, ou si vous voulez simplement qu'un récit paraisse moins convenu, regardez ces points :

- Supprimez la phrase où le narrateur explique la leçon, et terminez sur l'événement, l'image ou la décision.
- Nommez un sentiment simplement au lieu d'empiler les sensations physiques.
- Retirez les odeurs et la météo qui ne servent qu'à créer une ambiance.
- Nommez le livre, le lieu ou la chanson quand vous pensez à un titre précis.
- Laissez un fil ouvert, laissez un événement extérieur façonner la fin, ou racontez une partie de l'histoire dans le désordre.
- Gardez vos détails étranges et vos apartés au lecteur. Ils comptent parmi les éléments les plus humains d'un brouillon.

Le test de LAMP montre pourquoi c'est important. Polir les phrases a laissé ces choix en place, et le détecteur repérait encore les récits corrigés presque aussi bien que les originaux.

J'ai construit la partie 6 de [titus-humanizer](https://github.com/Dr-Titus100/titus-humanizer) sur ces résultats. Dans une réécriture normale, elle supprime les morales énoncées, les piles de sensations physiques, les odeurs décoratives et la météo qui reflète l'humeur. Les changements plus importants, comme ajouter une intrigue secondaire, réordonner les événements ou ouvrir une fin, modifient l'histoire elle-même. L'outil les propose donc et ne les applique que si l'auteur le demande.

## Les données sont ouvertes

L'équipe a partagé son code, les 10 272 consignes d'écriture, les 51 336 récits écrits par l'IA et les réponses à la grille pour chaque récit sur [github.com/jenna-russell/storyscope](https://github.com/jenna-russell/storyscope). Les récits humains n'y figurent pas, pour des raisons de droits d'auteur. Les auteurs précisent qu'ils ont utilisé la collection de livres uniquement pour la recherche universitaire et qu'ils ne soutiennent pas son usage pour entraîner des modèles d'IA ni pour produire des textes destinés à la vente.

## Ce que montre l'étude

La fiction écrite par l'IA diffère de la fiction humaine par ses phrases, et aussi par l'histoire qu'elles portent. Les modèles d'IA refont sans cesse les mêmes choix : expliquer le thème, garder l'intrigue sur une seule voie, finir sur le changement intérieur du héros et montrer les sentiments par le corps. Les récits humains couvrent un éventail bien plus large, et une plus grande part d'entre eux sont originaux. Comme le concluent les auteurs, les nouveaux modèles et les retouches simples effacent peu à peu les indices de surface, alors que changer ces choix narratifs « demande de profondes réécritures structurelles ».

*Source : Jenna Russell, Rishanth Rajendhran, Chau Minh Pham, Mohit Iyyer et John Wieting. « StoryScope: Investigating idiosyncrasies in AI fiction ». COLM 2026. [arXiv 2604.03136](https://arxiv.org/abs/2604.03136). L'article est en anglais, et les citations de ce billet sont mes traductions.*
