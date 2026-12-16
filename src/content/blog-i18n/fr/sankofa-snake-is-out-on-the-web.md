---
title: "Sankofa Snake est en ligne"
description: "Sankofa Snake, un jeu du serpent gratuit avec neuf niveaux inspirés de la culture ghanéenne, se joue désormais dans le navigateur d'un ordinateur, d'un téléphone ou d'une tablette."
---

Sankofa Snake se joue désormais sur le web. C'est un jeu du serpent gratuit qui fonctionne dans le navigateur d'un ordinateur, d'un téléphone ou d'une tablette, sans rien installer et sans créer de compte. Vous guidez sur le plateau un serpent fait de blocs de kente tissé et vous ramassez des cauris. Le jeu compte neuf niveaux, et chacun vous emmène dans un nouveau monde avec une nouvelle règle à apprendre.

Vous pouvez y jouer dès maintenant sur [titusnyarkonde.com/fr/games/sankofa-snake](https://titusnyarkonde.com/fr/games/sankofa-snake/). Les écrans du jeu sont en anglais pour l'instant.

<img src="../../../media/sankofa-snake-promo-highlights.gif" alt="Moments forts de Sankofa Snake : les neuf mondes des niveaux, une nouvelle disposition du Marché à chaque partie et la gamme de cinq notes que jouent les cauris" width="720" height="405" style="height: auto" loading="lazy">

## D'où vient le nom

Sankofa est un mot akan du Ghana. Il signifie « retourne le chercher ». L'oiseau Sankofa est l'un des symboles adinkra, et il représente un oiseau qui tourne la tête en arrière pour ramasser un œuf posé sur son dos. Cet oiseau est le logo du jeu. C'est un jeu du serpent, mais le logo est un oiseau. Oui, on peut y voir le serpent qui se retourne pour se mordre la queue. Mais la raison principale est de relier le jeu à la culture ghanéenne, et le symbole Sankofa était ce qui s'en rapprochait le plus à mes yeux. Sankofa représente le geste de revenir vers le passé pour en tirer des leçons. Il n'y a donc rien de mal à apprendre du passé.

Le reste du jeu puise aussi au Ghana. Le serpent et le cadre du plateau reprennent les couleurs et les bandes croisées du tissu kente. Le serpent mange des cauris, ces coquillages que l'on utilisait autrefois comme monnaie en Afrique de l'Ouest. Les véhicules sur la route sont des trotros, les minibus collectifs qu'on voit partout au Ghana, et des taxis. Le dernier niveau est un village de tisserands rempli de métiers à tisser.

J'ai dessiné moi-même chaque image du jeu, en code, et j'ai aussi créé chaque son en code. Le jeu ne charge aucun fichier image, aucun enregistrement sonore et aucune image de banque. Les motifs de kente suivent la façon dont on tisse le kente, mais ils ne copient aucun motif de tissu connu, et l'oiseau est un nouveau dessin de l'idée de Sankofa.

Le jeu a commencé comme un petit jeu du serpent que j'ai fait en R Shiny pendant mon master à Kigali, au Rwanda, à partir de [shiny_snake_loader d'Adam Spannbauer (licence MIT)](https://github.com/AdamSpannbauer/shiny_snake_loader.git). Sankofa Snake est pourtant un nouveau jeu, écrit de zéro pour le web, et il ne partage aucun code avec ce premier jeu.

## Comment jouer

L'idée est simple. Dirigez le serpent vers un cauri et mangez-le. Le serpent grandit d'un bloc à chaque cauri, donc le plateau se remplit à mesure que vous avancez. Mangez 20 cauris pour terminer un niveau et ouvrir le suivant.

La partie se termine si le serpent heurte sa propre queue, un obstacle ou un véhicule. Dans les trois premiers niveaux, le serpent peut sortir d'un côté du plateau et revenir de l'autre. À partir de la Ville, le bord du plateau est un mur.

**Sur un ordinateur**, dirigez le serpent avec les flèches du clavier ou avec W, A, S et D. Appuyez sur Espace, P ou Échap pour faire une pause, et sur M pour couper ou rétablir le son.

**Sur un téléphone ou une tablette**, appuyez sur les boutons fléchés sous le plateau, ou faites glisser le doigt sur le plateau dans la direction où vous voulez que le serpent aille. Touchez le plateau pour faire une pause. Si vous tournez l'écran de votre téléphone ou de votre tablette à l'horizontale, les flèches passent à côté du plateau.

Le jeu se met en pause tout seul quand vous passez à un autre onglet ou à une autre application, donc un appel ou un message ne vous fait jamais perdre une partie.

## Étoiles et scores

Terminer un niveau rapporte une étoile. Vous pouvez gagner jusqu'à deux étoiles de plus avec un score élevé et une fin rapide. Chaque cauri vaut plus de points une fois que le serpent a accéléré, et le jeu ajoute un bonus de temps quand vous terminez un niveau rapidement. Pour obtenir les trois étoiles, il faudra être à la fois rapide et régulier.

## Les neuf niveaux

| Niveau | Monde | Ce qui change |
| --- | --- | --- |
| 1 | Ferme (Farm) | Vous apprenez les commandes ici. Les bords communiquent entre eux, et le serpent garde la même vitesse tout le temps. |
| 2 | Parc (Park) | Le serpent accélère tous les 5 cauris. |
| 3 | Marché (Market) | Des étals bloquent des parties du plateau, il faut donc les contourner. |
| 4 | Ville (City) | Le bord du plateau devient un mur plein. Le heurter met fin à la partie. |
| 5 | Route (Road) | Des trotros et des taxis traversent le plateau. Ils s'arrêtent pour le serpent, donc vous traversez la route devant ou derrière eux. |
| 6 | Laboratoire (Lab) | Des bonus apparaissent sur le plateau pendant peu de temps. |
| 7 | Labyrinthe (Maze) | Des couloirs étroits laissent peu de place pour tourner, il faut donc prévoir son chemin vers chaque cauri. |
| 8 | Océan (Ocean) | Les courants poussent le serpent d'une case sur le côté quand il les traverse, et le rendent plus rapide quand il nage dans leur sens. |
| 9 | Village des tisserands (Weaving village) | Il réunit tous les défis à la vitesse maximale, avec des murs, des métiers à tisser, des trotros, des courants et des bonus. |

Le plateau change à chaque partie. Chaque partie place les étals, les bâtiments, les routes, les paillasses du laboratoire, les courants, les pirogues et les métiers à tisser à de nouveaux endroits, et le Labyrinthe est un labyrinthe entièrement nouveau à chaque fois. Le jeu laisse toujours libres au départ les cases devant le serpent, et il vérifie que le serpent peut atteindre chaque case ouverte du plateau. Aucune partie du plateau n'est jamais coupée du reste.

### Bonus

À partir du Laboratoire, des bonus apparaissent pendant peu de temps après certains cauris. Chacun a un effet différent :

- Le **sablier doré** est le ralenti. Le serpent avance plus lentement pendant un moment.
- Les **flèches rouges** raccourcissent le serpent, pour qu'il occupe moins de place sur le plateau.
- La **boucle verte** permet au serpent de traverser sa propre queue une fois.

### Courants

L'Océan et le Village des tisserands ont des courants, qui apparaissent sous forme de flèches sur le plateau. Quand le serpent traverse un courant, l'eau le pousse d'une case dans le sens des flèches. Quand il nage dans le sens du courant, le serpent va une fois et demie plus vite. Quand il nage à contre-courant, dans le sens opposé aux flèches, il va à la moitié de sa vitesse. Dans tous les cas, il reprend sa vitesse normale dès que sa tête sort du courant. Vous pouvez utiliser les courants pour atteindre un cauri plus vite, mais nager à contre-courant vous fait perdre du temps, et une poussée au mauvais moment peut envoyer le serpent contre une pirogue si vous ne faites pas attention.

## Trois autres façons de jouer

**Le défi du jour** change chaque jour. La date choisit l'un des neuf mondes, si les bords communiquent ou sont des murs, la vitesse du serpent et la présence ou non de bonus. Tout le monde reçoit le même défi à la même date, avec les cauris aux mêmes endroits, ce qui vous permet de comparer vos scores avec vos amis. Un nouveau défi commence à minuit dans votre fuseau horaire. Réussissez-le plusieurs jours de suite pour construire une série.

**Le jeu libre** est le jeu du serpent classique, dans n'importe quel monde que vous avez déjà ouvert, avec des bords qui communiquent ou des murs. Il n'y a pas de but. Vous continuez jusqu'à ce que le serpent heurte quelque chose, et le jeu retient votre meilleur nombre de cauris dans chaque monde.

**L'entraînement** ouvre les neuf niveaux à une vitesse plus lente et constante. Heurter quelque chose ne fait qu'arrêter le serpent jusqu'à ce que vous choisissiez une nouvelle direction, donc la partie ne se termine jamais. C'est un bon moyen d'apprendre un niveau difficile, et cela convient bien à une démonstration en classe.

## Le son

Chaque monde a son propre instrument. Chaque cauri que vous mangez joue la note suivante d'une gamme de cinq notes sur cet instrument, donc une bonne partie ressemble à une petite mélodie.

| Monde | Instrument |
| --- | --- |
| Ferme | Le gyil, un xylophone en bois du Haut-Ouest du Ghana |
| Parc | Une flûte en bambou |
| Marché | Une cloche en fer |
| Ville | Une corde de guitare |
| Route | Un klaxon |
| Laboratoire | Un carillon en verre |
| Labyrinthe | Un tambour à fente grave |
| Océan | Des gouttes d'eau |
| Village des tisserands | Le gyil et la cloche ensemble |

Il y a aussi de courts sons pour un bonus, un courant, une collision et un niveau terminé. Sur les téléphones qui le permettent, surtout sous Android, manger un cauri, heurter un obstacle et terminer un niveau produisent aussi une courte vibration. Vous pouvez activer ou couper le son et les vibrations dans l'écran How to play du jeu.

## Jouer au clavier ou avec un lecteur d'écran

Vous pouvez jouer à tout le jeu au clavier seul, menus compris. Le jeu indique aussi aux utilisateurs de lecteurs d'écran ce qui se passe, comme chaque cauri mangé, l'apparition d'un bonus, une collision ou un niveau terminé, avec le score.

## Votre vie privée

Vos scores, vos étoiles, vos niveaux terminés, votre série quotidienne et vos réglages restent dans votre propre navigateur, sur votre propre appareil. Le jeu n'envoie rien à aucun serveur, et il n'a ni publicité ni traceurs. Si vous voulez recommencer de zéro, le bouton Reset progress de l'écran How to play efface votre progression après vous avoir demandé de confirmer.

La page du jeu sur mon site propose aussi un espace d'avis, où vous pouvez dire ce que vous pensez du jeu et citer votre niveau préféré. Mon site conserve ces avis, comme l'explique sa page sur la confidentialité.

## Ressources

Voici où trouver le jeu, son code et les guides qui l'accompagnent.

- [La page du jeu](https://titusnyarkonde.com/fr/games/sankofa-snake/) sur mon site contient le jeu lui-même, une page qui explique comment jouer et les avis de la communauté.
- [Le code sur GitHub](https://github.com/Dr-Titus100/sankofa-snake) est ouvert à la lecture de tous, avec les fichiers des niveaux et les tests. Vous pouvez aussi voir chaque modification que j'ai faite.
- Les guides pédagogiques sont six leçons qui se servent du code du jeu pour enseigner la programmation. Elles traitent de la grille et du déplacement du serpent, des règles sous forme de fonctions, des niveaux sous forme de données, du hasard et des graines, de la boucle de jeu et du temps, et de la détection des collisions. Chaque leçon part de quelque chose que les élèves voient en jouant, puis propose des questions à traiter sur papier, des exercices au clavier et des notes pour l'enseignant avec les réponses. Elles conviennent à une classe de lycée, à un premier cours universitaire ou à un club de programmation.
- Le jeu existe aussi en version de bureau en Python, faite avec Pygame, et en version pour navigateur en R, faite avec Shiny. Les deux se jouent exactement comme le jeu web, avec les mêmes neuf niveaux, le même défi du jour et les mêmes sons. Les guides pédagogiques existent en TypeScript pour le jeu web, et en Python et en R pour les versions Pygame et Shiny respectivement.
- Le [journal des modifications](https://github.com/Dr-Titus100/sankofa-snake/blob/main/CHANGELOG.md) liste chaque changement de chaque version. Le site utilisait la version 0.10.2 au moment de ce billet.

## La licence

Sankofa Snake est gratuit, et le code peut être librement lu, copié, modifié, partagé et utilisé pour enseigner sous la Sankofa Snake License. Elle fonctionne comme la licence MIT bien connue, avec deux limites. Sans mon accord écrit, personne ne peut publier le jeu ou une version du jeu dans une boutique d'applications, et personne ne peut en faire une version en 3D. J'ai gardé ces deux droits pour moi parce que ce sont justement mes prochains chantiers.

Le nom « Sankofa Snake » et le logo de l'oiseau restent attachés au jeu officiel, donc si vous faites votre propre version, donnez-lui son propre nom et son propre logo.

## La suite

La version web est la première étape. J'en ai prévu deux autres.

**Des applications pour téléphone.** Je prépare Sankofa Snake pour l'App Store et Google Play, pour que vous puissiez l'installer sur votre téléphone comme n'importe quelle autre application. Le jeu marche déjà bien dans le navigateur des téléphones, avec les boutons fléchés, les glissements et les vibrations, donc les applications partiront de ce qui existe déjà. Elles suivront les mêmes règles que le jeu web, et les niveaux comme le défi du jour seront les mêmes partout.

**Une version en 3D.** Je compte aussi faire plus tard une version en 3D de Sankofa Snake.

## Par où commencer

Ouvrez [le jeu](https://titusnyarkonde.com/fr/games/sankofa-snake/), commencez par la Ferme et voyez jusqu'où vous allez. Essayez les défis du jour et voyez si vous arrivez à lancer une série. Si le jeu vous plaît, ou si quelque chose ne marche pas comme prévu, laissez un avis sur la page du jeu. J'aimerais beaucoup savoir quel est votre niveau préféré.
