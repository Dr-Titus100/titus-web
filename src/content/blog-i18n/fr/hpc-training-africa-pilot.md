---
title: "Enseigner le calcul intensif à des étudiants en Afrique : ce qu'un petit projet pilote nous a appris"
description: "Dans un article paru en novembre 2026, mes coauteurs et moi avons rendu compte d'un programme en ligne gratuit qui a formé des étudiants africains au calcul haute performance et leur a confié de vrais projets."
---

Le calcul haute performance, ou HPC en anglais, consiste à utiliser de nombreux processeurs à la fois pour résoudre des problèmes trop grands pour un ordinateur ordinaire. Les prévisions météo, la conception de médicaments, les modèles climatiques et l'entraînement des grands systèmes d'IA en dépendent. Les chercheurs qui savent se servir du HPC peuvent se poser de plus grandes questions.

Beaucoup d'étudiants en Afrique n'en ont jamais l'occasion. Leurs universités n'ont souvent pas de supercalculateur, proposent peu de cours de calcul parallèle et comptent peu de mentors qui utilisent ces outils. Nous voulions tester si un programme en ligne court et gratuit pouvait aider à combler cet écart, et ce qui ferait obstacle.

L'article, « Introducing HPC-Enabled Computational Research Training in Africa: A Pilot Study » (Former à la recherche numérique avec le HPC en Afrique : une étude pilote), est paru dans le *Journal of Computational Science Education* (volume 17, numéro 2) en novembre 2026. Je l'ai écrit avec James Afful, Onyeka Onyenemezu, Brian Kyanjo, Benjamin Atribawuni Asaaga et Joseph Oppong Akowuah. Il rend compte de la première session du Center for Computational Research and Education (CCRE), un programme qui initie à la recherche numérique des étudiants et de jeunes chercheurs en Afrique.

## Comment fonctionnait le programme

Nous avons fait connaître le programme pendant plus de deux mois sur LinkedIn, WhatsApp et Instagram. Vingt-quatre personnes ont postulé, et nous en avons retenu 12 pour un cours préparatoire obligatoire de quatre modules sur Google Classroom. Six ont terminé les quatre modules et sont passées à la phase principale. Elles y ont suivi des séances de formation sur Linux, le calcul à distance, l'ordonnancement des tâches, les scripts et la gestion de versions, puis ont travaillé en équipes encadrées par des mentors sur des projets exécutés sur du vrai matériel HPC. Des permanences, des exposés de chercheurs invités et une présentation finale complétaient le tout.

Nous avons interrogé les participants avant le programme (six réponses) et après (cinq réponses).

## Le point de départ des étudiants

L'enquête initiale a montré l'ampleur de l'écart :

- Cinq des six n'avaient aucun accès à des ressources HPC.
- Trois n'avaient jamais reçu de formation au HPC.
- Aucun n'avait suivi un cours complet sur le sujet.

Leurs objectifs étaient clairs et partagés. Les six voulaient des compétences en HPC, une communauté de pairs, de l'expérience dans l'écriture de logiciels à plusieurs et des méthodes pour leur propre domaine de recherche. Cinq voulaient renforcer leur CV pour des études de master ou de doctorat.

## Ce qui leur barrait la route, avant et après

Nous avons posé des questions sur les obstacles dans les deux enquêtes. Voici combien d'étudiants ont cité chacun d'eux :

| Obstacle | Avant (sur 6) | Après (sur 5) |
| --- | --- | --- |
| Pas d'accès à du matériel HPC | 5 | 5 |
| Pas de mentors | 6 | 5 |
| Coût | 5 | 5 |
| Pas de programme adapté | 4 | 1 |
| Pas de pairs avec qui apprendre | 4 | 3 |
| Mauvaise connexion internet | 1 | 1 |

Le seul obstacle que le programme a nettement réduit est le programme d'études. Avant, quatre sur six disaient n'avoir rien d'adapté pour apprendre. Après, un seul sur cinq. Le programme leur a donné des contenus et un cadre.

Les autres obstacles ont à peine bougé, ce qui est logique. Quelques semaines de formation ne peuvent pas donner un supercalculateur à un étudiant, payer du temps de calcul ou placer un mentor dans son université. Ce sont des problèmes d'infrastructure et de financement, et la formation seule ne peut pas les résoudre.

## Ce qu'en ont pensé les étudiants

Les étudiants ont donné au programme une note moyenne de 4,2 sur 5. Quatre lui ont donné 4 et un lui a donné 5. Les cinq ont dit qu'ils le recommanderaient. Deux des cinq ont désigné le projet d'équipe sur du vrai matériel HPC comme la partie la plus utile. Trois des cinq ont dit que des problèmes de connexion leur avaient fait manquer certaines séances ou certains contenus, alors qu'un seul avait cité internet comme obstacle. Personne n'a dit que la connexion l'avait empêché de participer.

Nous leur avons aussi demandé ce qu'ils comptaient faire ensuite :

- Cinq comptaient postuler en master ou en doctorat.
- Cinq comptaient postuler à d'autres programmes de HPC.
- Quatre comptaient utiliser des méthodes HPC dans leurs recherches ou leurs cours actuels.
- Quatre comptaient partager ce qu'ils avaient appris.
- Deux comptaient aider à développer des capacités de calcul dans leur propre établissement.
- Un comptait viser un poste en calcul scientifique ou en science des données.

## Ce que les étudiants ont construit

Les deux projets d'équipe montrent ce que les étudiants peuvent faire quand ils ont accès aux outils et à un accompagnement.

**Un modèle de réacteur plus rapide.** Une équipe a construit un modèle d'apprentissage automatique qui prédit le comportement thermique et hydraulique d'un réacteur de recherche de 10 mégawatts utilisé pour tester des matériaux. Les simulations complètes de ce type sont lentes. L'équipe a utilisé le HPC pour produire 1 000 exécutions de PLTEMP/ANL version 4.3, un code de référence pour les réacteurs, et a entraîné trois types de modèles pour reproduire les résultats : une forêt aléatoire, du gradient boosting et un réseau de neurones. Le gradient boosting a donné les meilleures prédictions. Elle l'a transformé en un outil web simple avec Streamlit, pour qu'un utilisateur obtienne une réponse en quelques secondes au lieu de lancer la simulation complète.

**Un classificateur de tumeurs cérébrales.** L'autre équipe a entraîné trois réseaux de reconnaissance d'images (EfficientNetB3, VGG16 et DenseNet121) sur des IRM du cerveau et les a combinés pour qu'ils votent sur chaque prédiction. Elle a utilisé une méthode appelée Grad-CAM pour mettre en évidence les zones de chaque image qui pesaient sur la décision, afin qu'un médecin puisse vérifier si le modèle regardait aux bons endroits. Elle l'a aussi mis en ligne sous forme d'application web.

## Les limites d'un projet pilote

C'était un petit projet pilote, et nous avons pris soin de ne pas en tirer trop de conclusions :

- Seuls six étudiants sont allés au bout, et seuls cinq ont répondu à l'enquête finale.
- Les deux enquêtes n'étaient pas reliées à chaque étudiant, si bien que nous n'avons pas pu suivre l'évolution de chacun.
- Tout reposait sur des déclarations. Nous n'avons pas testé les compétences avant et après.

Ces résultats décrivent donc l'expérience d'un petit groupe. Ils suggèrent ce qui fonctionne, sans le prouver.

## Nos recommandations

À partir du projet pilote, nous avons proposé cinq changements pour les programmes futurs :

1. Donner à chaque étudiant un identifiant anonyme, pour pouvoir apparier personne par personne les enquêtes d'avant et d'après.
2. Suivre l'usage de chaque module par les étudiants, pour voir où ils bloquent ou abandonnent.
3. Proposer des versions des contenus peu gourmandes en bande passante, comme des séances enregistrées et des diapositives téléchargeables, pour les étudiants mal connectés.
4. Inviter d'anciens participants à revenir comme mentors des nouvelles promotions, ce qui répond au manque de mentors et crée une communauté.
5. S'associer à des universités, des laboratoires nationaux, des centres de HPC et des programmes de crédits cloud pour offrir aux étudiants du temps de calcul sur du vrai matériel.

Plus largement, nous avons soutenu que développer les compétences en HPC en Afrique repose sur quatre éléments qui fonctionnent ensemble. Les étudiants ont besoin d'**accès** à de vraies ressources de calcul, de **préparation** grâce à un programme adapté, de **pratique encadrée** sur de vrais problèmes et de **pérennité** grâce à d'anciens participants devenus mentors, à des partenariats avec des établissements et à un accès durable au calcul. Notre projet pilote a montré des progrès sur la préparation et la pratique encadrée. L'accès et la pérennité demanderont des partenariats qui dépassent ce qu'un programme bénévole peut faire seul.

## Sources

- Afful, J., Nyarko Nde, T., Onyenemezu, O., Kyanjo, B., Asaaga, B. A. and Akowuah, J. O. (2026). Introducing HPC-Enabled Computational Research Training in Africa: A Pilot Study. *Journal of Computational Science Education*, 17(2). [https://doi.org/10.22369/issn.2153-4136/17/2/3](https://doi.org/10.22369/issn.2153-4136/17/2/3)
