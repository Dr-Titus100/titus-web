---
title: "Les agents d'IA ont besoin d'une langue commune"
description: "La prochaine étape de l'IA dépendra peut-être moins d'un modèle brillant que de la capacité de différents agents, outils et services à travailler ensemble en toute sécurité."
---

Imaginez que vous engagiez un assistant compétent qui ne peut pas ouvrir votre agenda, ne peut pas lire les fichiers que vous lui transmettez et ne peut parler à personne en dehors du bureau. L'intelligence seule ne rendrait pas cet assistant très utile.

Les agents d'IA ont le même problème. Un modèle peut bien raisonner sur une tâche, mais il lui faut aussi des moyens structurés pour accéder aux données, utiliser des outils, trouver d'autres agents et prouver ce qu'il a le droit de faire. C'est pourquoi des normes techniques aux noms comme MCP, A2A et Agent Skills reviennent sans cesse dans les discussions sur l'IA.

## La tuyauterie derrière un agent d'IA

Le Model Context Protocol, ou MCP, donne aux applications d'IA une façon commune de se connecter à des outils et à des informations. Anthropic l'a publié en open source en novembre 2024. Une connexion MCP peut permettre à un assistant de chercher dans une bibliothèque de documents approuvée, d'interroger une base de données ou de travailler dans un environnement de développement logiciel.

Agent2Agent, qu'on appelle en général A2A, remplit une autre fonction : la communication entre agents indépendants. Google l'a créé, puis l'a confié à la Linux Foundation. Agent Skills, lancé lui aussi par Anthropic, regroupe des instructions de tâche, des scripts et des ressources dans un dossier qu'un agent ne charge que lorsqu'une tâche en a besoin.

La plupart des gens ne verront jamais ces détails. Le bénéfice leur paraîtra pourtant familier. Les normes partagées du web et du courrier électronique permettent aux gens de communiquer d'un appareil à l'autre et d'une entreprise à l'autre. Les normes pour les agents pourraient faire de même pour l'IA, afin qu'une organisation puisse changer de modèle sans reconstruire chaque connexion de zéro.

## La compatibilité ne crée pas la confiance

Un connecteur universel soulève aussi une question de sécurité universelle. Si un agent peut accéder à une boîte de réception, à une base de données clients ou à un système de paiement, une instruction malveillante cachée dans un document pourrait chercher à détourner cet accès. Les chercheurs en sécurité appellent cela l'injection d'instructions (prompt injection). Un agent mal conçu pourrait divulguer des informations ou faire une action que son utilisateur n'a jamais voulue.

Les normes ont donc besoin d'identité, d'autorisations, de consentement et de journaux en plus de la compatibilité. Un agent devrait recevoir l'accès minimal qu'exige une tâche. Les actions sensibles devraient demander la confirmation d'une personne. Et une organisation devrait pouvoir voir quel agent a demandé une action, quels outils il a utilisés et ce qui s'est passé.

## Pourquoi la course aux normes compte

Sans normes partagées, les entreprises risquent de dépendre des produits d'un seul fournisseur d'IA. Avec trop de normes concurrentes, les développeurs se retrouvent face à un patchwork déroutant. Une réponse a consisté à confier les grands projets à une structure neutre.

En décembre 2025, la Linux Foundation a créé l'Agentic AI Foundation (AAIF) avec trois projets fondateurs : MCP d'Anthropic, goose de Block et AGENTS.md d'OpenAI. Amazon Web Services, Google, Microsoft, Bloomberg et Cloudflare l'ont rejointe comme membres de premier rang. En octobre 2026, la fondation accueillait dix projets, dont A2A et Agent Skills, si bien que les principaux protocoles d'entreprises rivales se trouvent désormais sous le même toit.

Les normes qui s'imposeront décideront qui contrôle le marché des agents d'IA. Elles décideront si les gens peuvent déplacer leurs flux de travail d'un service à l'autre, si les petits développeurs peuvent rivaliser et si les règles de sécurité font partie des fondations dès le premier jour ou s'ajoutent après un incident.

Ces protocoles discrets pèseront autant que les modèles sur l'avenir de l'IA, parce qu'ils fixent ce à quoi les modèles peuvent accéder, avec qui ils peuvent parler et à quel moment ils doivent s'arrêter pour demander la permission à une personne.

## Pour aller plus loin

- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Agent2Agent Protocol](https://a2a-protocol.org/)
- [Linux Foundation: Formation of the Agentic AI Foundation (December 2025)](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation)
- [Linux Foundation: Agent Skills and three other projects join the AAIF (October 2026)](https://www.linuxfoundation.org/press/agentic-ai-foundation-announces-four-new-projects-agent-skills-open-responses-openenv-and-opensandbox)
- [Agentic AI Foundation](https://aaif.io/)

Les sources ci-dessus sont en anglais.
