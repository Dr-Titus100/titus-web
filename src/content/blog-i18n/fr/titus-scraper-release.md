---
title: "titus-scraper : ce que disent les gens et la presse sur un sujet"
description: "Un outil gratuit et open source qui étudie ce que disent les gens et la presse sur un hashtag, un sujet ou un compte, et rédige un rapport à la manière d'un article de presse."
---

*Écrit en décembre 2026 pour la version 2.7.0.*

titus-scraper est disponible, gratuit et open source sous licence MIT. Vous lui donnez un hashtag (comme #BlackLivesMatter, #FixTheCountryNow ou #MakeAmericaGreatAgain), un sujet (comme « semaine de quatre jours ») ou un compte public. Il collecte des publications publiques et des articles de presse sur le sujet, vérifie les données, analyse le texte et rédige un rapport qui se lit comme un article de presse, avec sept graphiques et ses sources. Il fonctionne comme skill pour Claude et ChatGPT, comme plugin pour Claude Code et Codex, et comme outil en ligne de commande pour toute personne qui a Python.

Vous pouvez aussi en utiliser des parties sans rien installer. Les pages de titus-scraper sur mon site, [titusnyarkonde.com/fr/tools/titus-scraper](https://titusnyarkonde.com/fr/tools/titus-scraper/), vous permettent d'analyser vos propres publications dans votre navigateur, de préparer une étude complète, de consulter chaque source qu'il lit et de regarder une visite de quatre minutes et demie de toutes ses fonctions. Le code est sur GitHub, à l'adresse [github.com/Dr-Titus100/titus-scraper](https://github.com/Dr-Titus100/titus-scraper).

## Pourquoi je l'ai créé

J'ai travaillé comme analyste de données chez KCB Bank, au Rwanda (aujourd'hui BPR Bank, Rwanda), pendant environ un an, de juillet 2020 à juin 2021. Mon premier projet consistait à développer un outil de suivi des réseaux sociaux. La banque voulait mesurer l'engagement sur les réseaux sociaux et ce que les clients pensaient de ses produits et services. Les seules données disponibles venaient du service client. Elles montraient pourquoi les clients appelaient d'habitude pour se plaindre ou poser une question. Chaque fiche était le résumé de l'appel rédigé par un conseiller, avec ses propres mots. Ces résumés sont difficiles à analyser, et une analyse de sentiment à partir d'eux mesurerait surtout le ton des conseillers. Nous nous sommes donc tournés vers les données des réseaux sociaux. Nous avons extrait les commentaires et les publications des comptes de la banque sur les réseaux sociaux (surtout sur X, anciennement Twitter). Nous avons collecté les commentaires des clients sous les publications de la banque, ainsi que les publications qui mentionnaient la banque ou utilisaient ses hashtags, et nous les avons analysés. Nous avons ensuite construit un tableau de bord R Shiny qui extrayait les données chaque semaine et présentait l'analyse, comme le sentiment des publications. J'ai aimé ce projet, et il m'a donné une vraie expérience concrète en entreprise.

De façon générale, les chercheurs, les journalistes, les étudiants et les organisations veulent souvent savoir comment évolue une conversation. Combien de personnes parlent d'un hashtag ? Sont-elles surtout pour ou contre ? Qu'a rapporté la presse, et quand l'intérêt a-t-il culminé ? Répondre à ces questions oblige d'habitude à jongler entre plusieurs plateformes, chacune avec ses règles, puis à nettoyer les données et à faire l'analyse à la main.

Collecter des publications publiques entraîne aussi de vraies obligations. Chaque plateforme a ses conditions d'utilisation, certaines données appartiennent à des personnes qui ne s'attendaient pas à se retrouver dans une étude, et une citation d'un utilisateur ordinaire peut permettre de remonter jusqu'à son auteur. Je voulais un seul outil qui fasse tout le travail et intègre ces obligations à chaque étape, pour que la manière la plus simple de mener une étude soit aussi la plus prudente.

## Qu'est-ce qui a changé depuis mes années chez KCB Bank ?

Revenons à aujourd'hui. Avec des outils d'IA désormais à la portée de tous, j'ai décidé de transformer mon expérience chez KCB Bank en une skill open source pour Claude et ChatGPT, que chacun peut aussi utiliser depuis un terminal (ou une ligne de commande). L'idée est de rédiger un rapport à la manière d'un article de presse sur n'importe quel sujet ou hashtag. Voyez-le comme un reporter IA open source. À ma grande surprise, beaucoup de choses ont changé. Des sites web et des réseaux sociaux que nous extrayions facilement interdisent désormais l'extraction automatisée ou ont une règle explicite contre elle. X (anciennement Twitter) était l'un des plus faciles à extraire, et il existait même des paquets R et Python conçus rien que pour lui. Aujourd'hui, X, LinkedIn, Facebook et TikTok ont tous des règles strictes contre l'extraction. LinkedIn et Meta ont même poursuivi en justice des entreprises et des particuliers pour extraction de données. L'affaire la plus connue, [hiQ Labs contre LinkedIn](https://www.proskauer.com/blog/hiq-and-linkedin-reach-proposed-settlement-in-landmark-scraping-case), s'est terminée en décembre 2022 par une condamnation de hiQ à 500 000 dollars, et hiQ a aussi accepté de cesser d'extraire LinkedIn et de supprimer les données collectées. En 2022, Meta a également obtenu une décision de justice qui a arrêté une entreprise d'extraction à la demande appelée Octopus ([TechCrunch](https://techcrunch.com/2024/02/26/meta-drops-lawsuit-against-web-scraping-firm-bright-data-that-sold-millions-of-instagram-records/)). Beaucoup de sites ont en plus un fichier robots.txt qui interdit l'extraction automatisée sans autorisation. Facebook autorise la collecte de données pour la recherche universitaire, mais les données doivent être analysées sur la plateforme de Facebook et ne peuvent pas en sortir. YouTube interdit de créer de nouveaux indicateurs à partir de ses données. X n'autorise la collecte qu'avec une clé d'API et une autorisation, si bien que collecter des données sur X coûte désormais de l'argent. En décembre 2026, [l'API de X](https://docs.x.com/x-api/getting-started/pricing) facture 0,005 dollar par publication renvoyée, donc 100 000 publications coûtent environ 500 dollars. Ces restrictions sont devenues la plus grande limite de titus-scraper. Dans la suite de cet article, j'explique comment j'ai travaillé dans ce cadre. Je voulais construire un outil utile tout en faisant de mon mieux pour éviter toute infraction pouvant mener à un procès. Je ne veux pas me retrouver du mauvais côté de la loi.

## À quoi ressemble une étude

Chaque étude a son propre dossier et se déroule en quatre étapes.

**1. Préparer et approuver.** L'outil rédige un court plan d'étude (un protocole) et une liste des sources qu'il lira. Il note la revue éthique, qui peut être approuvée, exemptée, hors recherche sur des personnes ou en attente. Avant qu'une source soit utilisée, quelqu'un doit lire ses conditions et l'approuver, en notant sur quoi repose cette approbation : votre propre lecture des conditions, la décision d'un comité d'éthique, l'accord écrit de la plateforme ou une licence. Une source sans approbation n'est jamais utilisée, et chaque adresse web a besoin de sa propre approbation.

**2. Collecter.** Il lit les publications et les articles uniquement par les voies que chaque source prévoit pour les machines : API officielles, flux publics et plans de site. Il avance à un rythme poli. Un essai à blanc liste d'abord chaque site qu'il contacterait. Une source à laquelle il manque une clé est ignorée, et l'outil explique comment l'ajouter.

**3. Vérifier et analyser.** Un contrôle qualité montre ce que chaque étape de nettoyage a retiré, les trous dans les dates, les requêtes qui ont échoué et la place que prennent quelques comptes ou médias dans les données. Puis l'analyse tourne (voir plus bas).

**4. Lire, rédiger et publier le rapport.** Avant de regarder le moindre chiffre, Claude ou ChatGPT lit un lot de vraies publications et de vrais titres, issus des sources dont les conditions autorisent l'usage de l'IA. Il synthétise et rédige ensuite l'histoire comme le ferait une rédaction, puis produit le rapport en PDF, en fichier Word, en fichier Markdown, en page web ou en fichier LaTeX.

Avec Claude, Claude Code, ChatGPT ou Codex, vous le demandez avec des mots simples, par exemple :

> Utilise titus-scraper pour étudier #BlackLivesMatter sur Bluesky, Mastodon, GDELT et GhanaWeb sur les six derniers mois.

Claude ou ChatGPT pose des questions sur la revue éthique et les approbations des sources avant de collecter quoi que ce soit. Vous pouvez aussi demander un nombre de publications (« j'ai besoin de 100 publications ») ou un fichier Word au lieu d'un PDF.

## D'où viennent les données

L'outil lit les publications de Bluesky et de Mastodon, et celles de YouTube et de Reddit quand vous avez l'approbation nécessaire de ces plateformes. Reddit prévoit de commencer à retirer l'accès à sa Data API le 12 janvier 2027, et l'outil vous prévient avant cette date. Pour la presse, il lit GDELT (un index gratuit de titres de presse couvrant à peu près les trois derniers mois), l'API du New York Times avec une clé, l'API du Guardian sous licence du Guardian, ainsi que les plans de site et les flux publics de 165 médias anglophones dans 80 pays et régions. C'est vous qui choisissez les pays. Il lit aussi les blogs hébergés sur WordPress.com, tout flux RSS (Really Simple Syndication) ou Atom que vous lui donnez, et tout autre site que vous nommez.

Certaines plateformes connues manquent volontairement. X, LinkedIn, Facebook et TikTok n'offrent aucune voie officielle et gratuite vers les publications publiques, donc l'outil les laisse de côté, et le rapport le dit. Threads et Instagram sont aussi bloqués, y compris leurs API, de même que Medium.

Pour chaque média qu'il connaît, l'outil garde une trace de ce que disent ses conditions et son robots.txt sur la lecture automatisée et l'usage de l'IA, avec la date à laquelle quelqu'un les a lus. Cette trace se trouve dans un fichier que tout le monde peut ouvrir, `outlets.csv`. Dans la version 2.7.0, les 165 médias se répartissent en quatre groupes :

- **Jamais contactés (20).** Leurs conditions ou leur robots.txt interdisent la lecture automatisée, comme Reuters, AP et la BBC.
- **Titres seulement (78).** Leurs conditions interdisent l'usage de l'IA ou la fouille de données, donc l'outil ne lit que leurs titres et les tient à l'écart des modèles d'IA ainsi que de Claude et ChatGPT.
- **Entièrement lisibles (61).** La skill ou l'outil peut collecter leurs titres, et leurs articles complets une fois que vous avez approuvé chaque site pour cela. Seuls 20 d'entre eux ont des conditions qui autorisent l'usage de l'IA et aucune règle robots.txt contre Claude et ChatGPT, donc seuls ces 20 parviennent par défaut à Claude et ChatGPT.
- **Pas encore examinés (6).** Leurs sites bloquent les lecteurs automatisés, si bien que personne n'a pu lire leurs conditions.

Les éléments des médias dont l'usage de l'IA est inconnu comptent toujours dans les chiffres, mais Claude et ChatGPT ne les lisent pas. Avant de rédiger, Claude et ChatGPT vous diront combien d'articles ils ont mis de côté et vous demanderont s'il faut continuer sans eux, vérifier d'abord les conditions de ces médias ou les inclure.

Quand il lit des sites de presse, il suit le robots.txt de chaque site (le fichier où un site indique ce que les lecteurs automatisés peuvent visiter) et considère comme fermé un site dont le robots.txt est illisible. Il attend au moins 10 secondes entre deux requêtes vers un même site, vérifie la présence d'un paywall et arrête toutes les requêtes vers un site qui le bloque. Le texte intégral des articles ne vient que des sites que vous approuvez pour cela.

La [page des sources](https://titusnyarkonde.com/fr/tools/titus-scraper/sources/) de mon site liste chaque source, la clé dont chacune a besoin et chaque média par pays.

## Ce que couvre l'analyse

La skill ou l'outil nettoie le texte, fusionne les publications en double, garde les publications en anglais et signale les comptes suspects sans les retirer. Puis il mesure :

- **Qui parle.** Le nombre de comptes et de médias distincts, la part de publications originales, de réponses et de partages, l'engagement et les sites vers lesquels les gens renvoient.
- **Le ton.** Si chaque publication est négative, neutre ou positive, d'après un modèle de langage entraîné sur des tweets. Quand ce modèle n'est pas installé, il utilise VADER, une méthode plus simple fondée sur les mots. Chaque part est accompagnée d'une fourchette à 95 % (intervalle de confiance), pour que vous voyiez à quel point le chiffre est sûr.
- **L'émotion.** Sept émotions, d'après un autre modèle de langage.
- **La position.** Si chaque publication est pour, contre ou neutre vis-à-vis d'une cible que vous nommez.
- **Les thèmes.** Les principaux thèmes des publications, vérifiés plusieurs fois pour voir s'ils tiennent.
- **Les mots distinctifs.** Les mots qui distinguent un groupe d'un autre, comme les partisans et les opposants, ou une plateforme et les autres.
- **Les réseaux de mots et de hashtags.** Quels mots se suivent souvent, et quels hashtags apparaissent ensemble.
- **Les principaux titres.** Les titres regroupés en histoires entre médias et classés selon le nombre de médias qui les ont publiés.
- **La robustesse.** Les chiffres principaux recalculés de neuf façons, par exemple sur les publications originales seulement, sans les comptes suspects ou sans les cinq premiers médias, pour montrer si un résultat dépend d'une petite partie des données.

Les modèles d'IA laissent de côté les éléments des médias dont les conditions ou le robots.txt interdisent l'usage de l'IA, ainsi que les éléments de YouTube, sauf si YouTube l'a approuvé.

**Remarque :** un « compte suspect » est un compte qui se comporte comme un robot, un compte de spam ou un élément d'une campagne coordonnée. Par exemple, un compte qui publie beaucoup plus que ne le ferait une personne, ou de nombreux comptes qui publient le même texte. La skill ou l'outil ne peut pas être sûr que ces comptes sont faux, donc il ne les supprime pas. Supprimer de vraies personnes par erreur fausserait aussi les résultats. Il appose plutôt une marque (une étiquette) sur ces comptes. Les résultats principaux incluent tout le monde. Ensuite, l'un des tests de robustesse recalcule les chiffres principaux sans les comptes marqués. Si les résultats changent à peine, les comptes suspects ne sont pas à l'origine du résultat. S'ils changent beaucoup, le rapport le dit.

Les étiquettes d'un modèle de langage sont des estimations, donc l'outil prévoit aussi une vérification à la main, faite par deux vraies personnes, comme vous et un collègue ou deux assistants de recherche. Elle se fait en trois étapes :

1. **Étiqueter.** L'outil choisit un échantillon de publications, et chaque personne les étiquette à la main (par exemple comme négatives, neutres ou positives). Elles travaillent séparément, sans voir les réponses de l'autre.
2. **Comparer.** L'outil mesure à quel point les deux personnes sont d'accord, au-delà de ce que donnerait le hasard. Si deux personnes ne s'accordent pas sur le ton d'une publication, l'étiquette d'un modèle ne peut pas être fiable non plus.
3. **Corriger.** Les étiquettes humaines deviennent le corrigé. L'outil vérifie combien de fois le modèle a eu juste pour chaque publication et ajuste les parts du modèle selon ses erreurs habituelles. Par exemple, un modèle qui classe trop de publications comme négatives voit sa part négative revue à la baisse.

Une mesure que le modèle réussit assez souvent entre dans le rapport. Une mesure seulement passable est accompagnée d'un avertissement, et une mesure trop faible reste en dehors de l'histoire. La skill ou l'outil propose cette vérification avant de rédiger le rapport. Vous pouvez la sauter, et le rapport dit alors que personne n'a vérifié à la main les étiquettes du modèle.

## Le rapport

Le rapport s'ouvre sur un texte à la manière d'un article de presse : le résultat principal, les principales histoires, les fils narratifs, ce qu'a rapporté la presse, les positions des gens, un résumé, les limites et les dix sources les plus pertinentes. Chaque rapport a sept graphiques :

- **Volume.** Les publications par jour, par semaine ou par mois, avec les pics et l'actualité qui les explique.
- **Nuage de mots.** Les mots les plus utilisés.
- **Termes principaux.** Les mots les plus utilisés, comptés selon le nombre de publications et d'articles qui emploient chacun.
- **Réseau de mots.** Des flèches de chaque mot vers les mots qui le suivent souvent.
- **Carte des hashtags.** Les hashtags qui apparaissent ensemble, regroupés en communautés.
- **Ton par plateforme.** La part de publications négatives, neutres et positives sur chaque plateforme.
- **Ton dans le temps.** Le ton moyen par jour, par semaine ou par mois.

Chaque graphique a une légende et une explication simple construite à partir des données. Si vous voulez tous les tableaux, les méthodes et chaque source avec son lien, vous pouvez aussi demander le rapport d'analyse complet.

Vous pouvez aussi comparer deux à quatre sujets, comme #BlackLivesMatter et #MAGA. L'outil fait de chacun une étude à part avec les mêmes sources, dates et réglages, puis les met côte à côte : la taille de chaque conversation et le moment où elle culmine, les différences de ton et de position, et les points de rencontre, comme les éléments trouvés par les deux recherches, les hashtags communs et les médias qui ont couvert les deux.

## Comment il protège les personnes

L'outil ne lit que des contenus publics. Il ne se connecte jamais à la place de quelqu'un, ne contourne jamais un paywall, une limite de requêtes ou un blocage, et n'ignore jamais le robots.txt.

Depuis la version 2.7.0, une table d'autorisations décide, étape par étape, ce que l'outil peut faire de chaque élément : le compter, l'inclure dans les statistiques, lui appliquer les modèles d'IA, laisser Claude ou ChatGPT le lire, le transcrire ou le citer comme source. Chaque étape consulte la table avant de s'exécuter. Vous pouvez aussi limiter une approbation à certaines étapes, par exemple le comptage et les statistiques seulement.

Les rapports nomment et citent les personnalités publiques, les organisations et les médias, avec un lien. Ils paraphrasent les utilisateurs ordinaires et omettent leur nom, car une citation permet de remonter jusqu'à son auteur. L'outil ne conserve pas les noms affichés des comptes sociaux sauf si vous le demandez. Si quelqu'un demande à être retiré, une seule commande supprime ses publications de tous les fichiers construits à partir d'elles. Avant qu'un rapport ne soit diffusé, l'outil retire aussi les publications liées qui ont été supprimées après la collecte, et les éléments collectés expirent à la fin de la durée de conservation, qui est de 365 jours sauf si vous en fixez une autre. Les éléments du Guardian sont supprimés au bout de 24 heures, comme l'exigent les conditions du Guardian. Seul un dossier de données agrégées, sans identifiants, noms, liens ni texte de publication et avec les effectifs inférieurs à 10 masqués, est fait pour être partagé.

## Votre responsabilité en tant qu'utilisateur

Les sites marqués comme autorisés dans le registre des médias l'étaient à la date de sortie de la version 2.7.0, d'après leurs conditions et leur robots.txt à la date indiquée sur chaque ligne. Les conditions, les fichiers robots.txt et les règles sur l'usage de l'IA changent. Avant de collecter des données sur un site, vérifiez qu'il autorise toujours la collecte automatisée. Si ce n'est pas le cas, obtenez d'abord une autorisation écrite du site ou de l'ayant droit. Le développeur de cette skill ou de cet outil décline toute responsabilité pour la collecte sur des sites qui ne l'autorisent pas, ou pour tout autre mauvais usage de l'outil.

## L'essayer sur titus-web

Deux parties de titus-scraper fonctionnent directement sur mon site, dans votre navigateur. Rien de ce que vous collez ou envoyez ne quitte votre ordinateur.

- **[L'essayer](https://titusnyarkonde.com/fr/tools/titus-scraper/try/)** analyse les publications que vous collez ou un fichier CSV que vous ouvrez. Il montre comment les termes de recherche correspondent à chaque publication, le ton avec des fourchettes à 95 % (intervalles de confiance), les mots et les hashtags les plus utilisés, un nuage de mots, le réseau de mots et les publications dans le temps. Un échantillon de 34 publications inventées sur des pistes cyclables dans une ville imaginaire vous permet de le voir fonctionner avant d'utiliser vos propres données.
- **[Préparer une étude](https://titusnyarkonde.com/fr/tools/titus-scraper/plan/)** vous demande votre sujet, vos sources, vos pays et vos dates. Il vous donne toutes les commandes de l'étude, une liste des approbations et des clés nécessaires, et une demande que vous pouvez coller dans Claude ou ChatGPT.

La collecte complète tourne toujours sur votre propre ordinateur. Chaque source a ses propres conditions, clés et approbations, qui appartiennent à la personne qui mène l'étude, et les plus grands modèles de langage sont de gros téléchargements.

## Comment l'installer

Le plus simple est de donner à Claude, Claude Code, ChatGPT ou Codex le lien du dépôt, https://github.com/Dr-Titus100/titus-scraper.git, et de lui demander d'installer la skill. Il fait l'installation, ou vous guide pour toute étape qu'il ne peut pas faire lui-même.

Vous pouvez aussi l'installer vous-même :

- **Claude et ChatGPT.** Téléchargez `titus-scraper.zip` et envoyez-le comme skill.
- **Claude Code et Codex.** Ajoutez le dépôt comme marketplace de plugins et installez le plugin.
- **Ligne de commande.** Clonez le dépôt et installez les paquets Python. Il faut Python 3.10 ou plus récent. Un autotest intégré fait tourner chaque partie de l'outil sur des données d'exercice et rédige un rapport d'exemple.

La [page d'installation](https://titusnyarkonde.com/fr/tools/titus-scraper/install/) donne les étapes pour chaque cas. Les environnements de code de Claude et de ChatGPT (leur bac à sable) peuvent limiter les sites que l'outil atteint, donc pour une étude complète, Claude Code, Codex ou la ligne de commande sur votre propre ordinateur fonctionnent le mieux.

## Vos retours

Ouvrez [L'essayer](https://titusnyarkonde.com/fr/tools/titus-scraper/try/) et chargez les publications d'exemple, ou préparez une petite étude sur un hashtag que vous suivez. Si une source échoue, si un chiffre semble faux ou si une étape est difficile à suivre, ouvrez un ticket sur [GitHub](https://github.com/Dr-Titus100/titus-scraper/issues) en indiquant ce que vous avez lancé et ce que vous attendiez.
