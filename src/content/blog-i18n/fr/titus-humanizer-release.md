---
title: "titus-humanizer : des réécritures simples qui gardent chaque fait"
description: "Ce que change l'outil gratuit titus-humanizer, ce qu'il laisse intact, comment il note un texte et quatre façons de l'utiliser."
---

*Écrit le 13 novembre 2026 pour la v1.3.0, et mis à jour le 4 décembre 2026 pour la v1.5.0.*

titus-humanizer est désormais disponible, gratuit et open source sous licence MIT. C'est une compétence (skill) de correction pour Claude et ChatGPT qui retravaille un texte pour qu'il se lise comme s'il avait été écrit par une personne soigneuse qui s'exprime simplement. Il garde chaque fait, chiffre et nom de l'original, retire les caractères cachés avant de commencer et donne au texte un score d'habitudes d'IA de 0 à 1 avant et après la correction, pour que vous voyiez ce qui a changé. Par défaut, il corrige légèrement et garde chaque phrase qui fonctionne déjà. Il peut aussi relire un brouillon, faire des remarques sans réécrire, écrire avec des mots courts et simples, vérifier la rareté des mots, paraphraser et ajuster un texte à une longueur exacte ou maximale. Tous les modes fonctionnent sur du texte collé ou sur un fichier PDF, Word, Markdown ou LaTeX.

La dernière version est la v1.5.0. Le code, les règles et les tests sont sur GitHub, à l'adresse [github.com/Dr-Titus100/titus-humanizer](https://github.com/Dr-Titus100/titus-humanizer), et vous pouvez l'essayer sans rien installer sur [titusnyarkonde.com](https://titusnyarkonde.com/fr/tools/titus-humanizer/).

<img src="../../../media/titus-humanizer-promo-highlights-v1-5.gif" alt="Moments forts de la visite de titus-humanizer : une réécriture avec ses motifs repérés, le score d'habitudes d'IA d'un courriel d'exemple, un récit avant réécriture, les six modes, les types de fichiers acceptés et les étapes d'installation" width="720" height="405" style="height: auto" loading="lazy">

## Pourquoi je l'ai créé

Je travaille depuis des mois comme entraîneur d'IA, et j'ai beaucoup appris sur ce qui donne aux modèles d'IA un ton robotique. Je repère à l'œil nu beaucoup de textes écrits par l'IA, parfois dès les premières phrases. En vérité, les gens ont parfois le même ton et écrivent eux aussi comme des robots. Par exemple, des phrases comme « I hope this helps » (j'espère que cela vous aide) et « Let me know if you have any questions » (n'hésitez pas si vous avez des questions) sont souvent classées comme des phrases de chatbot, alors que les gens écrivent exactement ces phrases tout le temps dans des courriels et des messages. Pas étonnant que les détecteurs d'IA donnent autant de faux positifs. J'ai donc décidé d'apporter ma voix et d'aider les gens à écrire des textes plus simples et meilleurs.

Aujourd'hui, beaucoup de textes passent à un moment par un modèle d'IA, et les lecteurs ont appris à en reconnaître le résultat. Les signes sont connus : un tiret cadratin une phrase sur deux, « It's not just a tool, it's a movement », « In today's fast-paced world », « plays a vital role », une offre finale de continuer à aider. Chacun est petit. Ensemble, ils rendent un paragraphe générique et le lecteur lui fait moins confiance.

Beaucoup d'outils qui promettent de régler ce problème remplacent des mots par des synonymes. Cela laisse la structure en place, et la structure est souvent le plus gros problème. L'étude StoryScope (Russell, Rajendhran, Pham, Iyyer et Wieting, COLM 2026) montre à quel point. Les chercheurs ont pris 10 272 nouvelles écrites par des personnes, ont demandé à cinq modèles d'écrire un récit à partir de la même consigne que chacune et ont comparé les deux ensembles. Un classifieur qui ne voyait que les choix narratifs, sans aucune caractéristique de style, a séparé les récits d'IA des récits humains avec un macro-F1 de 93,2 %. Quand Gemini a réécrit 278 de ses propres récits pour en retirer les clichés, la prose trop fleurie et les explications redondantes, la détection n'est passée que de 95,5 % à 93,9 %. Polir les phrases a laissé en place les choix de l'histoire.

titus-humanizer travaille donc à trois niveaux : le mot, la phrase et, pour les récits et les textes de réflexion, ce que le texte choisit de dire.

## Des corrections légères par défaut

Depuis la v1.4.0, l'outil corrige légèrement sauf si vous demandez plus. Il garde chaque phrase qui respecte déjà les règles, ainsi que vos mots, vos nuances, vos opinions, l'ordre de vos idées et vos paragraphes, et ne change que la formulation qui enfreint une règle. Demandez une réécriture complète (« Rewrite this fully »), ou dites qu'un modèle a écrit le brouillon, et il réécrit en mots simples du début à la fin. Le rapport indique quel type de correction il a fait.

L'outil n'invente jamais de détails, donc un brouillon vague reste vague tant que vous n'apportez pas de faits. Après le rapport, il pose deux ou trois questions courtes sur des détails que vous seul connaissez, comme « How many students used the room last term? » (combien d'élèves ont utilisé la salle le trimestre dernier ?), et intègre vos réponses au passage suivant.

## Ce qu'il fait

Chaque correction suit les mêmes cinq étapes.

**1. Nettoyage des caractères cachés.** Le texte copié depuis des outils d'IA, des PDF ou des pages web contient souvent des caractères invisibles, comme des espaces de largeur nulle, des marques d'ordre des octets, des commandes de sens d'écriture, des espaces inhabituelles et des lettres d'apparence semblable, comme un « а » cyrillique dans un mot anglais. Ils perturbent la recherche, le correcteur orthographique et le comptage des mots. L'outil les retire et laisse intacts les émojis, les autres alphabets, le code, les liens et les chemins de fichiers. Le texte cité appartient à son auteur, donc l'outil n'y touche jamais. Le nettoyage retire tout de même les caractères cachés à l'intérieur d'une citation, parce qu'ils ne font pas partie des mots cités.

**2. Six règles strictes.** Ces motifs n'apparaissent jamais dans le résultat :

- les tirets cadratins, les points-virgules, les tirets utilisés comme pause entre deux propositions, et les points, barres ou flèches entre les éléments d'une même ligne
- la formule « it's not X, it's Y » (ce n'est pas X, c'est Y) et ses variantes
- les titres à l'impératif dans les diapositives et les rapports
- les slogans comme « One team. One vision. »
- les précautions comme « illustrative » ou « directional » appliquées à de vrais chiffres
- les phrases de chatbot comme « I hope this helps » et « Let me know if you have any questions »

Sans tirets ni points-virgules, un texte peut finir par n'utiliser que des virgules et des points, donc l'outil emploie aussi les autres signes simples là où ils conviennent : une vraie question, des parenthèses pour un aparté et deux-points avant une liste. Les plages de dates comme « Jul 2020 – Jun 2021 » et les puces en début de ligne respectent ces règles, donc les CV gardent leur mise en page.

**3. Des choix de jugement sur la formulation.** Les formulations faibles se rangent en cinq catégories : maladroite, fleurie, vague, inutile et illogique. Chacune s'accompagne d'un test, comme « le diriez-vous à voix haute à un collègue ? ». La voix passive relève désormais elle aussi du jugement. L'outil nomme qui a agi quand le passif le cache, et il garde le passif là où le genre l'attend, comme dans une partie méthodes ou un compte rendu de laboratoire. Il supprime aussi l'importance gonflée (« a pivotal moment »), le ton promotionnel, les autorités anonymes (« experts say »), le vocabulaire typique de l'IA comme « delve », « leverage » et « seamless », et des habitudes comme les ouvertures et les fins toutes faites. Cela comprend deux habitudes que les réécritures d'IA ont prises à la place des anciennes : des queues de phrase comme « , which shows how much we care » et des fins qui proposent quelque chose, comme « I'm happy to walk you through the numbers ». L'outil garde vos vraies nuances et réactions, comme « I think » ou « probably », et ne supprime que les précautions empilées et le remplissage vide.

**4. Des motifs à l'échelle de l'histoire.** Pour la fiction, les lettres de motivation personnelles, les essais et les discours, il applique ce qu'a trouvé StoryScope. Les récits d'IA ont tendance à énoncer leur morale (77 % des récits d'IA contre 52 % des récits humains), à montrer l'émotion par des piles de sensations physiques (81 % contre 38 %), à s'appuyer sur l'odorat (82 % contre 57 %) et à résoudre la fin par le choix et l'acceptation intérieure du héros. L'outil supprime la leçon énoncée et retire les odeurs décoratives et la météo qui reflète l'humeur. Il remplace une pile de sensations physiques par le sentiment dans vos propres mots, relié à une action ou à un détail déjà présent dans le brouillon, et il évite une phrase isolée comme « She was afraid. », devenue une habitude de réécriture à part entière. Les changements plus importants, comme ajouter une intrigue secondaire ou réordonner les événements, modifient l'histoire elle-même, donc il les propose et ne les applique que si vous le demandez. Il n'invente jamais d'événements, de personnages ni de références.

**5. Un score d'habitudes d'IA de 0 à 1.** Un script Python, qui n'utilise que la bibliothèque standard, note l'original et la correction. L'essentiel du score vient de la densité des motifs ci-dessus dans le texte. Le rythme des phrases, les débuts de phrase répétés et la variété du vocabulaire font le reste, et les CV et les diapositives ne tiennent pas compte du rythme. Un score de 0,60 ou plus est considérée comme élevée. Le rapport liste aussi tout motif des règles strictes qui resterait, vérifie le rythme de la correction (environ tous les 100 mots, au moins une phrase de moins de 6 mots et une de plus de 25, et jamais trois phrases de suite de longueur semblable) et donne la part de vos mots que la correction a gardés. L'outil ne fait un second passage que s'il reste un motif des règles strictes. S'il n'en reste aucun mais que le score est encore élevé, il le dit et vous demande si vous voulez un second passage.

## Les modes que vous pouvez demander

Si vous ne nommez aucun mode, l'outil fait ce qu'il fait par défaut : une correction légère, le nettoyage des caractères cachés et le score d'habitudes d'IA avant et après. Il a sept modes. Chacun ne s'applique qu'à la demande où vous le demandez, sauf si vous lui dites de le garder.

- **Relecture.** Demandez « Does this sound like AI? » ou « Review this », et il donne le score, puis liste chaque problème avec les mots exacts, leur emplacement, la catégorie et une version plus simple. Il ne réécrit rien et signale ce qui fonctionne déjà. Rapportez-lui un brouillon révisé, et il donne l'ancien et le nouveau score et dit quels problèmes sont réglés, lesquels restent et lesquels sont nouveaux.
- **Remarques.** Il cite chaque problème et pose une question à laquelle vous pouvez répondre, sans proposer de nouvelle formulation, pour que vous révisiez le texte vous-même.
- **Court et simple.** Des mots courts, des phrases courtes, pas de remplissage et des listes de trois puces au plus, pour les textes qui doivent être faciles à lire. Les phrases courtes ne conviennent pas toujours à l'écriture formelle, mais elles sont faciles à comprendre.
- **Vérification de la rareté.** Il indique la part des mots qui ne figurent pas parmi les 5 000 mots anglais les plus courants, avant et après une correction, et liste les mots moins courants que la correction a supprimés, pour que l'outil puisse remettre vos mots exacts. Seule, la vérification fait un rapport et ne change rien. La liste de mots vient de wordfreq, de Robyn Speer.
- **Plus de mots rares.** Pour un texte de 100 mots ou plus avec moins de 8 % de mots rares, il remplace des mots courants et vagues par des mots précis et moins courants, en visant environ 14 % de mots rares sans dépasser 20 %. Il change au plus un mot par phrase, n'utilise jamais le vocabulaire typique de l'IA et liste chaque changement pour que vous puissiez l'annuler.
- **Paraphrase.** Il redit un texte avec de nouveaux mots et dans un nouvel ordre, un peu comme QuillBot, et garde chaque fait, chiffre, nom et citation. Il n'ajoute aucune affirmation, suit les règles strictes et évite les mots que privilégient les outils de paraphrase, comme « utilize » et « enhance ». Une paraphrase garde en général de 40 % à 70 % des mots de l'original dans le même ordre.
- **Longueur cible.** Il corrige, réécrit ou paraphrase un texte pour atteindre une longueur exacte ou rester sous une limite, en caractères (avec ou sans espaces), en mots ou en pages. Il coupe le remplissage avant les faits et n'invente jamais de contenu pour atteindre une longueur plus grande. Pour un texte collé, une page fait environ 500 mots, ou 250 en double interligne. Pour un fichier Word, LaTeX ou PDF, il utilise le vrai nombre de pages du document.

Tous les modes fonctionnent aussi avec des fichiers. Donnez-lui un fichier texte, Markdown, LaTeX, Word ou PDF, et il vous rend le même type de fichier avec sa mise en forme, son balisage et ses commandes LaTeX intacts. Un PDF revient sous forme de fichier Word ou Markdown, puisqu'on ne peut pas modifier un PDF directement.

## Ce qu'il laisse intact

Certains textes ne sont pas à vous de les réécrire. Les citations, les blocs de citation et les dialogues gardent leurs mots et leur ponctuation exacts, quel que soit leur auteur. L'outil ne change que les mots en dehors d'une citation. Si une citation pose un problème, il la laisse telle quelle et signale le problème dans ses notes. Le score laisse aussi de côté le texte cité, donc une citation pleine de tournures d'IA ne compte pas contre votre correction. Le code, les chemins de fichiers, les liens et les émojis passent aussi sans changement, et le score les ignore, donc un mot comme « robust » dans un lien ne compte pas.

Le rapport vous le signale. Quand le texte contient des citations, du code, des chemins, des liens ou des émojis, il ajoute une ligne comme « Left as-is: 3 quotations ». Si la correction en a modifié, une ligne « Changed in the rewrite » indique lesquels rétablir.

## Un exemple

Voici un court courriel avec des motifs d'IA autour de ses citations comme à l'intérieur. L'exemple reste en anglais, tout comme le rapport de l'outil :

> I hope this message finds you well! I wanted to reach out to touch base regarding last week's feedback session, which was facilitated by our support team. The feedback underscores a pivotal moment for our scheduling tool, highlighting the need for a more seamless experience.
>
> Dr. Mensah wrote in her survey, "Our front desk told me, 'The new booking screen is robust; it just takes three clicks too many.' I agree with them." Moreover, she added that "the reminder texts are a game-changer — patients actually show up."
>
> Our account manager, Priya, summed it up in the debrief: 'When Dr. Mensah said "three clicks too many," she meant the reschedule flow, not the first booking.' It's not just a usability issue — it's a testament to how deeply rooted our workflows are in the clinic's day.
>
> In conclusion, the team is committed to leveraging these insights to elevate the experience. Please let me know if you have any questions!

Un modèle a écrit l'essentiel de ce courriel, j'ai donc demandé une réécriture complète :

> Our support team ran a feedback session last week, and the main finding is that the scheduling tool takes too many steps.
>
> Dr. Mensah wrote in her survey, "Our front desk told me, 'The new booking screen is robust; it just takes three clicks too many.' I agree with them." She also wrote that "the reminder texts are a game-changer — patients actually show up."
>
> Our account manager, Priya, summed it up in the debrief: 'When Dr. Mensah said "three clicks too many," she meant the reschedule flow, not the first booking.' The extra steps are in rescheduling. The team will use this feedback to cut them.

Et le rapport en dessous :

```
AI-habit score: 0.80 (high) before, 0.03 (low) after
Patterns before: AI vocabulary (check in context) x7, inflated significance x3, em dash x1, reject-then-assert x1, chatbot residue x1, passive voice (check in context) x1
Patterns left after: none
Hard-rule patterns left: none
Rhythm check on the rewrite: passed
Words kept from the original: 27%
Hidden characters removed: none
Left as-is: 3 quotations
Note: the text is short, so the script dampened the score and it is less reliable.
titus-humanizer is a humanizer skill. It isn't an AI detector.
```

La formule de politesse, « underscores a pivotal moment », « Moreover », la phrase « not just X, it's Y » et l'offre finale ont disparu. Les trois citations, citations imbriquées comprises, sont passées mot pour mot, avec leur point-virgule et leur tiret cadratin intacts. Une correction légère d'un brouillon que vous avez écrit vous-même garderait bien plus de vos mots que 27 %.

## Quatre façons de l'utiliser

Vous n'avez pas besoin de Claude ni de ChatGPT pour commencer.

- **Le Checker** sur [titusnyarkonde.com](https://titusnyarkonde.com/fr/tools/titus-humanizer/checker/) note n'importe quel texte, repère chaque motif là où il apparaît et retire les caractères cachés. Il fonctionne dans votre navigateur sans compte, et votre texte ne quitte jamais votre ordinateur.
- **La page Rewrite** envoie votre brouillon et l'ensemble des règles à Gemini, Claude ou OpenAI avec votre propre clé d'API, puis note l'original et le résultat. Vous pouvez demander une correction légère, une réécriture complète, une paraphrase, une relecture ou seulement des remarques. L'offre gratuite de Google ne coûte rien, même si Google peut utiliser le texte de l'offre gratuite pour améliorer ses produits.
- **N'importe quel chatbot.** Copiez les règles depuis le site dans Gemini, Copilot, Perplexity ou l'outil que vous utilisez déjà, et demandez-lui d'humaniser votre texte. Une version courte tient dans les assistants qui limitent la taille des messages.
- **Installez-le.** Le plus simple est de donner à Claude, Claude Code, ChatGPT ou Codex le lien du dépôt, https://github.com/Dr-Titus100/titus-humanizer.git, et de lui demander d'installer l'outil. Chaque version contient aussi `titus-humanizer.zip`, que vous pouvez téléverser dans claude.ai sous Plugins > Skills ou dans ChatGPT sous Plugins > Skills. Dans Claude Code, il s'installe comme une extension :

```
/plugin marketplace add Dr-Titus100/titus-humanizer
/plugin install titus-humanizer@titus-humanizer
```

Codex l'installe aussi comme une extension :

```
codex plugin marketplace add Dr-Titus100/titus-humanizer
codex plugin add titus-humanizer@titus-humanizer
```

Le README donne les étapes complètes pour chacun, ainsi qu'une configuration de Custom GPT pour les offres sans skills. Un Custom GPT prend désormais trois fichiers de connaissances : les règles, le script et la liste de mots pour la vérification de la rareté.

Une fois installé, il suffit de le lui demander. Voici des exemples de demandes en anglais :

- « Humanize this: » suivi de votre texte renvoie une correction légère, le court rapport et deux ou trois questions sur des détails.
- « Rewrite this fully » renvoie une réécriture complète en mots simples.
- « Rewrite this and tell me what you changed » ajoute la liste des changements.
- « Does this sound like AI? » renvoie une relecture qui cite chaque problème, nomme sa catégorie et donne une version plus simple.
- « Give me feedback only » cite chaque problème avec une question qui vous aide à le régler vous-même.
- « Here's my revised draft », après une relecture, renvoie l'ancien et le nouveau score et dit quels problèmes la révision a réglés, lesquels restent et lesquels sont nouveaux.
- « Keep it short and simple » renvoie des phrases courtes en mots simples.
- « Check word rarity » indique la part des mots moins courants avant et après une correction.
- « Use less common words » remplace des mots courants et vagues par des mots précis et liste chaque remplacement.
- « Paraphrase this » redit le texte avec de nouveaux mots et garde chaque fait.
- « Cut this to 1,000 words » ou « Make it exactly 500 characters » ajuste le texte à cette longueur.
- N'importe laquelle de ces demandes avec un fichier PDF, Word, Markdown ou LaTeX joint donne le même résultat dans le même type de fichier, avec sa mise en forme conservée. Un PDF revient sous forme de fichier Word ou Markdown.
- « Do a deeper rewrite of this story » autorise les changements de structure.

## Ce que mesure le score

Le score d'habitudes d'IA compte les motifs d'écriture d'IA que vise cet outil, donc un score plus bas signifie une écriture plus simple et meilleure. Un score bas ne prouve pourtant pas qu'une personne a écrit le texte. titus-humanizer est un outil pour humaniser les textes. Ce n'est pas un détecteur d'IA, et le score ne vient pas de GPTZero, de Turnitin ni d'aucun autre détecteur. Le nettoyage retire les caractères invisibles, mais il ne retire pas les métadonnées des fichiers. Cet outil ne vise pas les filigranes de l'IA, mais il peut aider à les réduire. Les filigranes de l'IA sont invisibles à l'œil et s'accumulent de façon statistique dans tout le texte, ils sont donc difficiles à cibler. Un texte peut paraître tout à fait normal et contenir quand même des filigranes d'IA, et le seul moyen de les détecter complètement est un détecteur qui connaît la clé secrète de l'entreprise d'IA.

## Comment il est testé

Le dépôt compte 141 tests automatiques qui tournent sous Python 3.9 et 3.13 à chaque modification. Ils comprennent des exemples de CV, de prose, de paraphrase et de longueur avec le résultat avant et après enregistré, donc toute modification du script apparaît comme une différence. Ils vérifient aussi que l'écriture humaine simple obtient un score bas, que les dates et les puces d'un CV passent, que chaque citation d'un original survit mot pour mot dans sa réécriture et qu'une correction légère garde au moins 85 % des mots d'un brouillon simple. Les tests plus récents créent de petits fichiers Word et PDF pour vérifier la lecture et le comptage des pages, et couvrent les vérifications de rareté et de longueur.

La détection des citations rate deux cas très rares : trois niveaux de citations imbriquées qui réutilisent des guillemets doubles droits, et un signe des pouces à l'intérieur d'une citation. Dans les deux cas, une partie de la citation peut compter dans le score, et la correction laisse quand même la citation intacte. Le README mentionne les deux.

## Sources

Les règles s'appuient sur des normes professionnelles d'écriture pour corriger les textes générés par l'IA, sur la page de Wikipédia [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing), que l'outil paraphrase, et sur l'étude [StoryScope](https://arxiv.org/abs/2604.03136). Tous les exemples de l'outil sont originaux. La liste de mots pour la vérification de la rareté vient de [wordfreq](https://github.com/rspeer/wordfreq), de Robyn Speer, partagée sous la licence [Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Ces sources sont en anglais.

## Vos retours

Collez un brouillon dans le [Checker](https://titusnyarkonde.com/fr/tools/titus-humanizer/checker/), ou installez l'outil et demandez-lui d'humaniser un texte que vous avez écrit cette semaine. Si une correction perd un fait, rate un motif ou signale quelque chose à tort, ouvrez un ticket sur [GitHub](https://github.com/Dr-Titus100/titus-humanizer/issues) avec le brouillon et ce que vous attendiez. Ces paires avant et après m'aident à améliorer les règles.
