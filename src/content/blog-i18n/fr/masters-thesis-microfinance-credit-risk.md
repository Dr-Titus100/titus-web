---
title: "Qu'est-ce qui rend un microcrédit équitable, et quand les emprunteurs cessent-ils de payer ?"
description: "Mon mémoire de master a étudié les taux d'intérêt et les défauts de paiement dans une institution de microfinance au Ghana, à l'aide des mathématiques et de vrais dossiers de prêts."
---

En juin 2020, j'ai soutenu mon mémoire de Master of Science en sciences mathématiques à l'African Institute for Mathematical Sciences (AIMS) de Kigali, au Rwanda. La professeure Corina Constantinescu, de l'Université de Liverpool, a dirigé mon mémoire. Son titre est « Credit Risk Modelling in Microfinance: A Case Study of a Microfinance Institution (MFI) in Ghana ».

Les institutions de microfinance prêtent de petites sommes à des personnes que les banques refusent souvent, comme les commerçants des marchés, les agriculteurs et les patrons de petites entreprises. Ces prêts peuvent aider une famille à lancer ou à développer une activité. Ils ont aussi souvent des taux d'intérêt très élevés, et beaucoup d'emprunteurs manquent leurs échéances et finissent par devoir de l'argent en retard. Je voulais savoir deux choses. À quoi ressemblerait un taux d'intérêt équitable pour un microcrédit ? Et qu'est-ce qui prédit vraiment qu'un emprunteur cessera de payer ?

## Première partie : une formule pour un taux de prêt équitable

Les économistes Robert Jarrow et Philip Protter ont fait remarquer que presque aucune recherche ne s'était demandé comment fixer des taux d'intérêt équitables en microfinance. Ils ont donné une définition théorique du taux équitable. Mon mémoire est parti de cette définition et y a ajouté une condition. Un taux équitable devrait aussi permettre aux emprunteurs de rembourser autant qu'ils le peuvent pendant que le prêteur récupère autant qu'il le peut. J'ai posé cela comme un problème d'optimisation, c'est-à-dire une façon de trouver la meilleure valeur possible sous un ensemble de contraintes.

J'en ai tiré une formule de calcul rapide qu'un régulateur pourrait utiliser pour estimer un taux équitable sans des années de données détaillées. Je l'ai établie de deux façons, avec deux méthodes courantes de remboursement d'un prêt (un fonds d'amortissement et une annuité constante). Les deux ont donné le même taux. La version à annuité constante demande beaucoup plus de calculs dès qu'un prêt dépasse trois périodes.

La formule a montré que les taux équitables des microcrédits montent très vite, de façon exponentielle, quand le taux d'intérêt de référence de l'économie augmente. Ils grimpent aussi rapidement quand les défauts deviennent plus fréquents ou quand le coût d'octroi et de suivi d'un prêt est élevé par rapport au prêt lui-même. Dans un scénario, avec le taux de la Banque du Ghana à 14,5 % et un prêteur qui consacrait 10 % de la valeur du prêt à son octroi et à son suivi, le taux équitable ressortait à environ 37 % au maximum.

## Deuxième partie : pourquoi les prêts de groupe marchent mieux avec un responsable

Beaucoup de microcrédits sont accordés à des groupes d'emprunteurs qui partagent la responsabilité du remboursement. J'ai construit un modèle de la façon dont les membres d'un groupe s'influencent. Il a montré que quatre éléments réduisent le risque de défaut dans un prêt de groupe :

- avoir un responsable de groupe qui garde un œil sur les autres membres
- accorder des prêts de plus en plus importants aux emprunteurs qui remboursent
- appliquer des taux de plus en plus bas à ces prêts plus importants
- relier l'institution de microfinance à une banque classique, pour que les emprunteurs puissent espérer passer plus tard à des prêts plus importants

## Troisième partie : ce que montraient les vrais dossiers de prêts

Pour les données, j'ai travaillé avec une institution de microfinance au Ghana qui a des agences à Accra, Ashaiman, Tamale et Bolgatanga et environ 22 000 clients. L'échantillon couvrait 4 450 clients. J'en ai retiré 46 parce que leurs dossiers comportaient trop d'erreurs ou de valeurs manquantes.

Les dossiers n'indiquaient pas qui était en défaut, il me fallait donc une règle. J'ai considéré qu'un emprunteur était en défaut dès qu'il avait plus de 91 jours de retard de paiement, ce qui correspond à la durée de trois mois d'un bon du Trésor. Selon cette règle, 3 687 emprunteurs étaient en défaut et 717 ne l'étaient pas. Les taux d'intérêt étaient élevés. Environ trois prêts sur quatre avaient un taux supérieur à 50 % par an.

J'ai utilisé l'analyse de survie, un ensemble de méthodes conçues pour étudier le temps qu'il faut pour qu'un événement se produise. Les médecins s'en servent pour étudier combien de temps les patients vivent après un traitement. Ici, l'« événement » était le défaut sur le microcrédit.

Les principaux résultats :

- **Les six premiers mois étaient sans risque.** Presque personne ne faisait défaut pendant les six premiers mois d'un prêt. Ensuite, les défauts augmentaient vite. Le délai médian avant défaut était de huit mois.
- **La fréquence des paiements comptait le plus.** Les emprunteurs qui payaient chaque semaine faisaient défaut plus tôt que ceux qui payaient chaque mois, avec des délais médians de 8 et 10 mois. Dans tous les modèles que j'ai ajustés, la fréquence de remboursement était le prédicteur le plus fort du défaut. Environ 92 % des clients de l'institution payaient chaque semaine.
- **Un taux élevé ne suffisait pas à prédire le défaut.** Les emprunteurs qui payaient plus de 50 % et ceux qui payaient moins avaient des courbes de survie semblables. Les taux d'intérêt semblaient jouer en combinaison avec d'autres facteurs, et leur effet changeait au cours de la vie du prêt.
- **Le sexe ne faisait aucune différence.** Le sexe était le seul facteur qui n'était statistiquement significatif dans aucun modèle.
- **Les prêts au personnel étaient les plus sûrs.** Les prêts accordés au personnel de l'institution duraient le plus longtemps, avec une médiane de 13 mois avant défaut, sans doute parce que le personnel rembourse directement sur son salaire.

Dans l'ensemble, les modèles prédisaient correctement les défauts dans environ 71 % des cas. Leur exactitude augmentait au cours de la vie d'un prêt, parce que l'essentiel de l'information sur le défaut arrive après le sixième mois.

## Ce que j'ai recommandé

- Garder des microcrédits courts, d'environ 8 à 10 mois au plus.
- Fixer un plafond légal aux taux d'intérêt de la microfinance. J'ai proposé de ne pas dépasser trois fois le taux de la Banque du Ghana, une fois que les prêteurs auront fait baisser leurs taux de défaut.
- Récompenser les bons emprunteurs par des prêts plus importants à des taux plus bas.
- Toujours nommer, pour les prêts de groupe, un responsable bien intégré socialement.
- S'associer avec des banques classiques.
- Recueillir et conserver correctement les données. Une grande partie de mon temps est passée à nettoyer des dossiers en désordre.

L'étude portait sur un seul prêteur, donc les résultats peuvent être différents ailleurs. Un an plus tard, mes coauteurs et moi avons utilisé les données du même prêteur dans un article publié qui applique l'apprentissage automatique à la même question. Cet article a [son propre billet sur ce blog](../machine-learning-microcredit-scoring/).

## Sources

- Nde, T. N. (2020). *Credit Risk Modelling in Microfinance: A Case Study of a Microfinance Institution (MFI) in Ghana.* MSc thesis, African Institute for Mathematical Sciences, Rwanda.
- Jarrow, R. and Protter, P. (2019). Fair microfinance loan rates. *International Review of Finance*, 19, 909–918.
