---
title: "Ce qui s'est vraiment passé lors de la panne de Microsoft 365 en novembre"
description: "Pendant presque une journée entière, une grande partie du monde n'a pas pu ouvrir Outlook. Voici ce qui l'a causée, qui elle a le plus touché, ce qu'elle a mis en danger et ce qu'elle a coûté."
---

Le jeudi 12 novembre 2026 à 16 h 20 UTC (11 h 20 sur la côte est des États-Unis), les systèmes de Microsoft ont signalé que des utilisateurs avaient du mal à accéder à leur messagerie. En moins de deux heures, Outlook et Exchange Online avaient cessé de fonctionner pour la plupart des utilisateurs dans le monde. Microsoft a déclaré la fin de l'impact principal à 16 h 10 UTC le vendredi 13 novembre, 23 heures et 50 minutes après le début. Sa dernière mise à jour aux clients est arrivée tôt le samedi.

Microsoft affirme qu'aucun attaquant n'a joué de rôle. Un bogue logiciel vieux de plusieurs mois, un afflux de trafic et un manque de serveurs de réserve se sont conjugués par un après-midi chargé, et la panne s'est propagée à partir de là.

## Ce qui l'a causée

Microsoft a publié un rapport préliminaire après incident le 15 novembre et un rapport final le 20 novembre. Les deux se trouvent dans le centre d'administration Microsoft 365, accessible aux seuls clients, et des sites d'actualité informatique en ont publié des copies et des résumés. Les rapports décrivent quatre problèmes survenus en même temps.

### Un bogue caché depuis juillet

En juillet, Microsoft a déployé une modification sur les serveurs passerelles placés entre les utilisateurs et Microsoft 365. Sous forte charge, cette modification poussait les processus internes des serveurs à se disputer les mêmes verrous, ce qui épuisait le temps processeur et la mémoire des serveurs. Pendant plus de trois mois, rien ne s'est passé. Le bogue était plus grave sur les machines récentes dotées de plus de cœurs, et Microsoft avait fait ses tests de charge sur du matériel plus ancien avec moins de cœurs, si bien que les tests ne l'ont jamais détecté.

### Un afflux de trafic venu de Teams

Environ 15 heures avant la panne, à 1 h 07 UTC le 12 novembre, Teams a basculé automatiquement et déplacé son trafic vers la passerelle principale, celle-là même qui sert la messagerie Exchange Online. Le rapport final de Microsoft indique que le problème a commencé dans sa région de l'est des États-Unis, et la bascule a envoyé vers cette passerelle le trafic Teams du monde entier.

### Moins de capacité de réserve

Près de 14 % des serveurs passerelles étaient déjà hors service. Le rapport préliminaire l'attribuait à un problème sans lien survenu la veille. Le rapport final, tel que le résume TechBag, indique que ces serveurs étaient arrêtés dans le cadre d'un déploiement logiciel de routine.

### Le pic de l'après-midi aux États-Unis

Tout cela est survenu pendant la période la plus chargée de la journée pour les utilisateurs américains.

### Comment une panne est devenue mondiale

À mesure que des serveurs étaient débordés, le système envoyait leur trafic vers des serveurs sains, qui étaient à leur tour débordés. En moins de deux heures, plus de 80 % des serveurs passerelles avaient cessé de répondre. Les barrières qui empêchent normalement une panne dans une région de gagner les autres n'ont pas tenu.

Le rétablissement a été lent. Quand les ingénieurs redémarraient des serveurs, le trafic en attente les submergeait et ils retombaient en panne. Un retour en arrière normal était difficile parce que la modification fautive datait de plusieurs mois. Les ingénieurs ont fini par remettre le code de connexion dans sa version antérieure, qui fonctionnait, ont réparé chaque serveur un par un et ajouté de la capacité. L'Asie-Pacifique a été rétablie en premier, puis l'Europe, et la messagerie web était revenue à la normale dans le monde entier à 14 h 17 UTC le vendredi.

## Ce qui a cessé de fonctionner

Exchange Online a été le plus touché. La plupart des gens ne pouvaient pas ouvrir leur boîte aux lettres dans Outlook ou dans d'autres applications de messagerie, et les courriels arrivaient avec des heures de retard. Des fonctions de Teams, SharePoint, OneDrive et Copilot qui reposent sur Exchange Online ont aussi cessé de marcher. Le rapport final ajoute que la plupart des utilisateurs ne pouvaient pas lancer les applications de bureau Copilot ni charger les applications web, et que deux outils de sécurité de Microsoft ont pris du retard. Purview a envoyé ses alertes en retard, et Defender a été lent à retirer des courriels malveillants déjà arrivés dans les boîtes de réception.

Microsoft n'a pas dit combien de personnes ont perdu l'accès. Environ 430 millions de personnes utilisent Microsoft 365. Downdetector a reçu des signalements de 74 pays et territoires dans l'heure qui a suivi le début, et les signalements concernant Outlook ont culminé à eux seuls à environ 130 000.

## Qui a été le plus touché

Les hôpitaux, les administrations et les écoles l'ont le plus ressenti, parce qu'ils font passer une grande partie de leur travail quotidien par la messagerie et les agendas.

Dans la santé, une partie du personnel du NHS en Angleterre n'a pas pu utiliser la messagerie NHS.net, certains sont passés aux dossiers papier et des hôpitaux ont annulé des opérations. À Toronto, Unity Health a déclenché un « code gris » pour une panne d'infrastructure, et plusieurs autres hôpitaux de la ville ont signalé des problèmes de messagerie. Un hôpital de Montréal a signalé des retards dans les demandes de rendez-vous.

Du côté des administrations, la panne a touché la police fédérale australienne et son service de renseignement ASIO, des systèmes publics au Japon et à Singapour, ainsi que la Cour suprême des Philippines. À la Chambre des représentants des États-Unis, des collaborateurs ont dit avoir perdu une journée de travail législatif. Le ministère de l'Éducation en Angleterre, le régulateur des examens Ofqual et de nombreuses écoles ont aussi signalé des perturbations.

VIA Rail, au Canada, a prévenu ses passagers que les courriels liés à leur voyage pourraient ne pas arriver. Les compagnies aériennes indiennes IndiGo et Akasa Air ont eu des problèmes avec la messagerie de leur service client. Des courtiers, des assureurs et des gestionnaires de fonds à Taïwan ont signalé des perturbations, et une société a annulé une opération de rachat d'obligations prévue. Richemont a repoussé ses résultats trimestriels, et Workhorse Group a déplacé sa conférence sur les résultats du 12 au 16 novembre.

Les outils d'IA sont tombés avec elle. Les connecteurs Microsoft d'OpenAI et le connecteur Microsoft 365 d'Anthropic, y compris le complément Claude for Outlook, ont cessé de fonctionner pour la plupart des requêtes, même si ChatGPT et Claude eux-mêmes sont restés disponibles.

## Était-ce une cyberattaque ?

Non. Microsoft a parlé d'« un problème technique sans lien avec la cybersécurité ni avec l'IA ou les agents ». Copilot est tombé en panne parce qu'il dépend des mêmes services que la messagerie.

## Les risques de sécurité qu'elle a créés

Même sans attaque, la panne a ouvert plusieurs brèches.

### De l'hameçonnage qui s'est servi de la panne comme appât

Le 13 novembre, Microsoft Threat Intelligence a repéré de faux avis de panne. Les objets commençaient par « Outage - » et les courriels citaient le vrai numéro d'incident de Microsoft, EX1550543. Ils annonçaient que Microsoft supprimerait sous 24 heures les courriels retenus pendant la panne, sauf si l'on cliquait sur un bouton « Restore Messages », qui menait à une fausse page de connexion Microsoft. Microsoft a dit que la campagne ressemblait à une tentative de vol de mots de passe, sans pouvoir confirmer qu'il y en ait eu. La société de sécurité Fortra a constaté que certains de ces courriels avaient franchi les filtres de Microsoft elle-même.

### Les équipes de sécurité ont perdu de vue leurs systèmes

Les fonctions de Defender et de Purview avaient du retard, et beaucoup d'alertes de sécurité parviennent au personnel par Outlook. Des experts en sécurité ont dit à TechTarget et à Infosecurity Magazine qu'un tableau de bord calme pendant la panne ne voulait pas dire que rien ne se passait, et que les connexions suspectes ou les nouvelles règles de transfert de courriel apparues pendant ces heures méritent un second examen.

### Des solutions de repli risquées

Les salariés qui ne pouvaient pas accéder à leur messagerie professionnelle se sont tournés vers leur messagerie personnelle, des services personnels de partage de fichiers et des applications de messagerie instantanée, qui échappent aux contrôles de sécurité de l'entreprise. Certaines équipes informatiques ont assoupli des règles ou accordé des droits d'administrateur temporaires et des exceptions à l'authentification multifacteur (MFA) pour que les gens puissent continuer à travailler. Les experts ont conseillé de passer en revue et de supprimer ces exceptions ensuite.

### Des arnaques par téléphone

Les experts ont averti que des attaquants pouvaient appeler ou écrire au personnel en se faisant passer pour le support informatique, pour demander des réinitialisations de mot de passe ou des validations MFA.

### Des courriels perdus

Microsoft affirme qu'aucun courriel professionnel n'a été perdu définitivement, parce qu'elle a porté de 24 à 48 heures la durée pendant laquelle elle continue de retenter la remise. Certains messages retardés destinés à des boîtes personnelles que personne n'avait ouvertes depuis plus de 30 jours ont expiré, et les expéditeurs ont reçu des avis de non-remise.

## Les entreprises ont-elles perdu de l'argent ?

Oui, surtout en temps de travail perdu, même si personne ne peut le mesurer précisément. Les estimations varient beaucoup :

- Environ 7 milliards de dollars de productivité perdue, selon le cercle de réflexion Anderson Economic Group, tel que rapporté par CNN. Le groupe n'a pas publié sa méthode.
- Environ 16 milliards de dollars de pertes économiques, selon la société de risque cyber Kovrr, un chiffre que Reuters a qualifié d'estimation « à la louche ». Kovrr a évalué les pertes assurées à environ 700 millions de dollars.
- Probablement moins de 100 millions de dollars de pertes assurées, avec une limite haute de 350 millions, selon le modélisateur d'assurance CyberCube. Il a noté que la messagerie ne fait pas partie du processus de paiement dans la plupart des entreprises, donc beaucoup ont pu continuer à vendre.

L'écart entre ces chiffres vient de ce que chacun compte. Les estimations de productivité comptent les heures de travail perdues. Les estimations d'assurance ne comptent que les pertes que paieraient les polices cyber, et beaucoup de polices ne couvrent pas une panne chez un fournisseur de cloud.

Les sources que j'ai lues ne signalent aucun procès ni aucune baisse du cours de l'action Microsoft.

### Les remboursements de Microsoft

Le contrat de service de Microsoft pour Exchange Online prévoit des crédits quand la disponibilité descend sous certains seuils. Une personne qui n'a pas pu utiliser sa messagerie pendant toute la panne a perdu près de 24 heures, donc le service a fonctionné pour elle environ 96,7 % du mois de novembre. À ce niveau, Microsoft rembourse la moitié de l'abonnement Exchange Online de ce mois. Les clients doivent réclamer le crédit dans le centre d'administration ou auprès de leur revendeur avant la fin décembre. Le contrat précise que les crédits ne couvrent ni le chiffre d'affaires perdu ni les autres pertes commerciales.

## Ce que Microsoft dit vouloir changer

Le rapport final dresse la liste de 13 mesures de suivi, dont 9 assorties d'échéances allant jusqu'au début de 2027. Parmi elles :

- faire basculer Teams uniquement dans la région touchée
- répartir les serveurs passerelles en groupes séparés pour qu'une panne ne puisse pas s'étendre à tout le parc
- repérer une perte de capacité prolongée avant que la marge de réserve soit épuisée
- faire des tests de charge sur le matériel le plus récent, avec le plus de cœurs, au pic de trafic
- remettre les serveurs en service progressivement après une panne, pour que le trafic en attente ne les fasse pas retomber
- prévenir les clients plus vite

Le premier avis aux clients est parti environ 20 minutes après le début de l'impact général. Quatre des corrections datées sont prévues pour fin décembre 2026 et les cinq autres pour fin mars 2027.

## Sources

- Microsoft, revue préliminaire après incident pour EX1550543 et MO1550821, datée du 15 novembre 2026, telle que la reproduit [Office Watch](https://office-watch.com/2026/microsoft-365-outage-explained/).
- Microsoft, revue finale après incident, datée du 20 novembre 2026, telle que la résument [TechBag](https://www.thetechbag.com/blog/microsoft-365-final-report-teams-traffic-newer-servers) et [Xcelocloud](https://www.xcelocloud.com/resources/microsoft-365-outage-final-report).
- [Fiche d'état du service Microsoft EX1550543](https://www.cloudadminhub.com/microsoft-365-service-health/ex1550543/), Cloud Admin Hub.
- [ABC News](https://abcnews.com/US/outlook-outage-cause-microsoft-reason-teams-down/story?id=138174626), "Microsoft identifies issues leading to global Outlook outage."
- [Couverture en direct de TechRadar](https://www.techradar.com/news/live/outlook-outage-nov-2026), du 12 au 13 novembre 2026.
- [AscenWork](https://www.ascenwork.com/blogs/microsoft-365-outage-november-2026-explained/), "Microsoft 365 outage November 2026 explained."
- [ACS Information Age](https://ia.acs.org.au/article/2026/microsoft-says-months-old-bug-caused-global-outage.html), "Microsoft says months-old bug caused global outage."
- [Office 365 for IT Pros](https://office365itpros.com/2026/11/16/exchange-online-outage-nov26/), sur la panne et les crédits de service.
- [Al Jazeera](https://aljazeera.com/news/2026/11/13/microsoft-hit-by-global-outages-what-happened-and-why), "Microsoft hit by global outages: What happened and why?"
- [Wikipedia, 2026 Microsoft outage](https://en.wikipedia.org/wiki/2026_Microsoft_outage), pour les rapports du NHS, de la Chambre des représentants des États-Unis, des écoles et de Richemont, et pour l'estimation d'Anderson Economic Group.
- [ForkLog](https://www.forklog.com/en/global-microsoft-365-outage-affects-governments-businesses-and-ai-firms/) et [IBTimes Singapore](https://www.ibtimes.sg/A000P1W), sur les gouvernements, les compagnies aériennes, les sociétés financières de Taïwan et les outils d'IA.
- [Streamline](https://streamlinefeed.co.ke/news/microsoft-outlook-outage-disrupts-hospitals-and-rail-worldwide), sur les hôpitaux canadiens et VIA Rail.
- [SecurityWeek](https://securityweek.com/microsoft-rules-out-cyberattack-in-outage-warns-of-phishing-campaign), sur la déclaration de Microsoft et la campagne d'hameçonnage.
- [Fortra](https://www.fortra.com/blog/threat-actors-exploit-microsoft-365-outage-credential-phishing-campaign), sur les e-mails d'hameçonnage.
- [TechTarget](https://www.techtarget.com/news/microsoft-outage-puts-security-monitoring-recovery-under-review/874793/) et [Infosecurity Magazine](https://www.infosecurity-magazine.com/news/microsoft-365-outage-security/), sur la surveillance de sécurité et les solutions de contournement.
- [FourWeekMBA](https://fourweekmba.com/ai-microsoft-365-outage-explained-cause-cost-and-7-numbers/), pour les estimations de Kovrr et CyberCube telles que les ont publiées Reuters et CyberCube.

Les sources ci-dessus sont en anglais.
