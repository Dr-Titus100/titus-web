---
title: "Anthropic in 2026: every major Claude model, product, and turning point"
description: "A month-by-month look at what Anthropic shipped in 2026, from Claude Cowork and the Mythos models to Claude Duet, and the company news that shaped it, with a source for every fact."
date: 2026-12-26T14:50:00Z
tags: ["AI"]
---

Anthropic had the busiest year in its history in 2026. It released more than a dozen new Claude models, launched five new products, fought the US Department of Defense in court and went public in one of the largest stock offerings ever. This post goes through the year in order, with the main focus on Claude models and products. Every fact links to its source in the list at the end. Where a claim is still unconfirmed, I say so.

## The models

Since Claude 3, Anthropic has sold its models in three sizes: Haiku (the smallest and cheapest), Sonnet, and Opus (the most capable). In 2026 it added a fourth, larger class called Mythos, and a public version of it called Fable.

**Opus 4.6 and Sonnet 4.6 (February).** Claude Opus 4.6 came out on February 5. It added "agent teams", where several Claude agents split up a large task, and Claude in PowerPoint [1]. Sonnet 4.6 followed on February 17. Axios reported that it came close to the larger model at a lower price [2].

**Opus 4.7 (April).** Opus 4.7 arrived on April 16 [3]. CNBC noted that Anthropic itself called it "broadly less capable" than Mythos, which it had shown a week earlier [4]. Some users complained that it used more tokens and refused more requests than the version before it [5].

**Mythos Preview and Project Glasswing (April).** Word of a model called Claude Mythos leaked on March 26 through draft blog posts left in a public database [6]. On April 7, Anthropic announced it officially as its most capable model, and gave early access to 11 companies and organizations through Project Glasswing, a program to find and fix security flaws in important software [7]. It didn't release Mythos to the public because of how well it could find software vulnerabilities. Two weeks later, Mozilla said it had used Mythos Preview to find and patch 271 security bugs in Firefox [8].

**Opus 4.8 (May).** Claude Opus 4.8 came out on May 28 [9].

**Fable 5 and Mythos 5 (June).** On June 9, Anthropic released Claude Mythos 5 to its trusted-access program and Claude Fable 5 to everyone else. Fable is a version of Mythos with extra safeguards. If a request falls in a high-risk area such as cybersecurity or biology, Fable hands it to a less capable model [10]. Three days later, on June 12, Anthropic turned off all access to both models to follow a US Department of Commerce order about foreign nationals [11]. The government let more than 100 US organizations use Mythos 5 again on June 26, then lifted the restriction on June 30. Fable returned on July 1 [12].

**Sonnet 5 and Opus 5 (summer).** Claude Sonnet 5 launched on June 30 [13], and Opus 5 on July 24 [14].

**Fable 5.1 and Mythos 5.1 (September).** The 5.1 versions came out on September 1. Anthropic said typical workloads would cost about 25% less than on Fable 5, and agent workloads up to about 45% less [15].

**The 5.5 family (September and October).** Opus 5.5 arrived on September 22 [16], Sonnet 5.5 on September 28 [17] and Haiku 5.5 on October 7 [18].

**Fable 5.2 and Mythos 5.2 (November).** Anthropic called these its most capable models for coding, finance, and science when it released them on November 9 [19].

**Opus 5.6 and Sonnet 5.6 (December).** The last models of the year came out on December 21 [20]. With them, Anthropic added new limits. Claude now declines some mathematics research that could weaken the codes that protect online banking and messaging, and research on how to pretrain large language models [21]. Mathematicians criticized the math limits as too broad, and some researchers asked whether the research limits were also meant to slow down competitors [22].

## The products

**Claude Cowork.** Cowork launched in January as a research preview. It works like Claude Code with a friendlier window: Claude gets access to folders you choose and can read, write and organize files, run code and work through tasks with many steps [23]. In February, Anthropic added connectors for Google Drive, Gmail, DocuSign, and FactSet, plus plugins for fields such as finance, engineering, and human resources [24]. In March it added Dispatch, which lets you send a Cowork task from your phone to your computer, and let Claude operate other programs on your computer, such as a browser or a spreadsheet [25]. Cowork moved into a Chrome sidebar in August [26]. In September, the separate Cowork tab went away, and its features became part of ordinary Claude chats [27].

**Claude Code.** In February, Anthropic added Claude Code Security, which reviews a codebase for security flaws [28]. In March, the source code of the Claude Code command-line app leaked and revealed several features that hadn't been announced [29]. In May, Anthropic introduced "dreaming", a research-preview feature of its Managed Agents API. Between sessions, it tidies an agent's long-term memory by merging duplicates and deleting stale entries [30].

**Claude Design (April).** Released on April 17 for paying customers, Claude Design turns a written request into designs, prototypes, slides, and marketing material [31].

**Claude Science (June).** Announced on June 30 as a public beta for paid subscribers, Claude Science focuses on biology research and drug development [32].

**Claude in Chrome (August).** The Chrome extension that lets Claude browse websites, click and fill in forms for you became generally available in August, a year after its first small pilot [33].

**Agent Skills goes to a foundation (October).** Agent Skills is the open format Anthropic published in December 2025 for giving AI agents specialized instructions and workflows. On October 22, Anthropic donated it to the Agentic AI Foundation. By then, more than 70 agent platforms used it, including ChatGPT, Cursor, GitHub Copilot, and VS Code [34].

**Claude Duet (October to December).** Anthropic unveiled Duet on October 21. It checks the services you connect, such as Gmail, Slack or Stripe, and tells you about things that may need your attention without being asked. It can prepare drafts on its own, but it asks for your approval before sensitive steps such as sending a message or making a payment [35]. After nearly two months of testing, Duet launched in 153 countries on December 10. The European Union, the UK, and Switzerland weren't included [36].

**Claude Conjectures (December).** On December 17, Anthropic published an open catalog of biology ideas that Claude found by searching public scientific data, along with up to $100 million in grants for scientists who want to test them [37].

## Rules, safety, and research

**A new constitution.** Anthropic trains Claude with a written "constitution" that describes how the model should behave and why. In January, it published a new version of about 23,000 words, up from about 2,700 in 2023 [38]. It updated the document again on December 21 [37].

**Outside safety checks.** In September, Anthropic said it would give independent evaluators permanent, employee-like access to its models, so they could check whether the company follows its own safety rules. Accenture was the first [39]. In October, a team from METR, a nonprofit that tests AI models, joined [37].

**Math results.** In July, Anthropic mathematician Levent Alpöge posted a counterexample that disproves the Jacobian conjecture (except in two dimensions), found with Claude Fable 5. In November, he said he had found a proof of the Riemann hypothesis with Claude's help, and published a version written for the Lean proof checker [40]. Experts haven't yet confirmed the Riemann proof independently [41].

## The company

**Ads and the Super Bowl.** In February, Anthropic ran its first Super Bowl commercials. The ads poked fun at chatbots that promote products in the middle of a conversation, and Anthropic promised that Claude would stay free of ads. OpenAI had just started testing ads in the free version of ChatGPT [42].

**The Pentagon dispute.** In February, the Department of Defense demanded that it be allowed to use Claude for "all lawful purposes". Anthropic refused to drop two limits, on mass surveillance of Americans and on fully autonomous weapons [43]. On February 27, President Trump ordered federal agencies to stop using Anthropic's tools [44]. The Pentagon formally named Anthropic a "supply chain risk" in March. A federal judge blocked that decision, calling it likely retaliation [45]. A later appeals court ruling allowed a separate blacklisting to stand [46], and the Defense Department finished phasing out Claude in October [47].

**Money and the IPO.** In February, investors put $30 billion into Anthropic, a deal that valued the whole company at $380 billion, then $65 billion in May, which raised the value to $965 billion [48]. It filed for an initial public offering on October 26 [37]. It priced its shares at $83 on November 18, and trading began on the Nasdaq under the ticker ANT on November 19 [49]. When the deal closed on November 20, Anthropic had sold 1.127 billion shares, raising about $93.5 billion before fees. With a private sale of shares to companies such as Nvidia, Google, and Microsoft, the total came to about $117.6 billion [50].

**Copyright.** In July, a US judge approved Anthropic's $1.5 billion settlement with book authors, the largest known settlement in a US copyright case [51]. Music publishers filed new lawsuits over song lyrics during the year [51].

## What the year shows

Three things stand out to me. First, the pace: a new frontier model came out roughly every month. Second, Claude moved from a chat window into the places where people work, such as their files, their browser, their inbox, and their lab notebooks. Third, safety decisions became business decisions. Anthropic held back its strongest model, lost its government business over two limits on military use, and closed the year by restricting some kinds of research. Whether those choices hold up under the pressure of being a public company is the question for 2027.

## Sources

1. TechCrunch, [Anthropic releases Opus 4.6 with new 'agent teams'](https://techcrunch.com/2026/02/05/anthropic-releases-opus-4-6-with-new-agent-teams/), February 5, 2026.
2. Axios, [Anthropic's basic model is almost as smart as its advanced model](https://www.axios.com/2026/02/17/anthropic-new-claude-sonnet-faster-cheaper), February 17, 2026.
3. Anthropic, [Introducing Claude Opus 4.7](https://www.anthropic.com/news/claude-opus-4-7).
4. CNBC, [Anthropic rolls out Claude Opus 4.7, an AI model that is 'broadly less capable' than Mythos](https://www.cnbc.com/2026/04/16/anthropic-claude-opus-4-7-model-mythos.html), April 16, 2026.
5. Business Insider, [The Claude-lash is here: Opus 4.7 is burning through tokens](https://www.businessinsider.com/anthropic-claude-opus-4-7-backlash-tokens-2026-4), April 2026.
6. Fortune, [Anthropic left details of an unreleased model in a public database](https://fortune.com/2026/03/26/anthropic-leaked-unreleased-model-exclusive-event-security-issues-cybersecurity-unsecured-data-store/), March 26, 2026.
7. Anthropic, [Project Glasswing: Securing critical software for the AI era](https://www.anthropic.com/glasswing).
8. Ars Technica, [Mozilla: Anthropic's Mythos found 271 security vulnerabilities in Firefox 150](https://arstechnica.com/ai/2026/04/mozilla-anthropics-mythos-found-271-zero-day-vulnerabilities-in-firefox-150/), April 2026.
9. Anthropic, [Introducing Claude Opus 4.8](https://www.anthropic.com/news/claude-opus-4-8).
10. Anthropic, [Claude Fable 5 and Claude Mythos 5](https://www.anthropic.com/news/claude-fable-5-mythos-5), June 9, 2026.
11. BBC News, [Anthropic's Claude Fable 5 and Mythos 5 AI suspended over security fears](https://www.bbc.com/news/articles/c932g3v3e13o), June 12, 2026.
12. CNBC, [Anthropic says Trump admin has lifted export controls on Claude Fable 5 and Mythos 5](https://www.cnbc.com/2026/06/30/anthropic-says-trump-admin-has-lifted-export-controls-on-claude-fable-5-and-mythos-5.html), June 30, 2026.
13. Claude Docs, [Claude Sonnet 5](https://platform.claude.com/docs/en/models/sonnet-5/overview).
14. TechCrunch, Anthropic launches Opus 5, July 24, 2026, and the [Claude Opus 5 System Card](https://www-cdn.anthropic.com/b514064af1408018e64b1ad24e7d5e75850b4ffd/Claude%20Opus%205%20System%20Card.pdf).
15. Anthropic, [Introducing Claude Fable 5.1 and Mythos 5.1](https://www.anthropic.com/claude-fable-and-mythos-5-1), and The Verge, [Anthropic launches Claude Fable 5.1](https://www.theverge.com/ai-artificial-intelligence/987830/anthropic-claude-fable-mythos-5-1), September 1, 2026.
16. Reuters, [Anthropic unveils Claude Opus 5.5](https://www.reuters.com/business/anthropic-unveils-claude-opus-55-2026-09-22/), September 22, 2026.
17. Anthropic, [Introducing Claude Sonnet 5.5](https://www.anthropic.com/claude-sonnet-5-5).
18. Yahoo Finance, [Anthropic reveals Haiku 5.5 model as AI pricing war intensifies](https://finance.yahoo.com/technology/article/anthropic-reveals-haiku-55-model-as-ai-pricing-war-intensifies-180000423.html), October 7, 2026.
19. Anthropic, [Introducing Claude Fable 5.2 and Claude Mythos 5.2](https://www.anthropic.com/claude-fable-and-mythos-5-2), November 9, 2026.
20. Anthropic, [Introducing Claude Opus 5.6 and Claude Sonnet 5.6](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6), December 21, 2026.
21. Anthropic, [Expanding our safeguards on AI research](https://www.anthropic.com/news/expanding-safeguards-ai-research), December 18, 2026.
22. The Verge, [Claude is refusing to do a ton of math now](https://www.theverge.com/ai-artificial-intelligence/1061986/claude-is-refusing-to-do-a-ton-of-math-now), December 23, 2026, and TechCrunch, [Is Anthropic restricting AI research for safety, or to 'kneecap' its competitors?](https://techcrunch.com/2026/12/19/is-anthropic-restricting-ai-research-for-safety-or-to-kneecap-its-competitors/), December 19, 2026.
23. Wired, [Anthropic's Claude Cowork is an AI agent that actually works](https://www.wired.com/story/anthropic-claude-cowork-agent/), January 2026.
24. CNBC, [Anthropic updates Claude Cowork tool built to give the average office worker a productivity boost](https://www.cnbc.com/2026/02/24/anthropic-claude-cowork-office-worker.html), February 24, 2026.
25. CNBC, [Anthropic says Claude can now use your computer to finish tasks for you](https://www.cnbc.com/2026/03/24/anthropic-claude-ai-agent-use-computer-finish-tasks.html), March 24, 2026.
26. Engadget, [Claude Cowork can now run in a Chrome sidebar](https://www.engadget.com/2235919/claude-cowork-can-now-run-in-a-chrome-sidebar/), August 2026.
27. Claude, [Cowork is now part of Claude](https://claude.com/es/resources/articles/cowork-is-now-claude) (Spanish), September 2026.
28. Fortune, [Anthropic is turning AI bug hunting into a security tool](https://fortune.com/2026/02/20/exclusive-anthropic-rolls-out-ai-tool-that-can-hunt-software-bugs-on-its-own-including-the-most-dangerous-ones-humans-miss/), February 20, 2026.
29. Wikipedia, [Claude (AI): Claude Code](https://en.wikipedia.org/wiki/Claude_(AI)), section on the March 2026 source code leak.
30. VentureBeat, Anthropic introduces "dreaming" for Managed Agents, May 7, 2026, as cited in Wikipedia, [Claude (AI)](https://en.wikipedia.org/wiki/Claude_(AI)).
31. VentureBeat, [Anthropic just launched Claude Design](https://venturebeat.com/technology/anthropic-just-launched-claude-design-an-ai-tool-that-turns-prompts-into-prototypes-and-challenges-figma), April 17, 2026.
32. MIT Technology Review, [Claude Science is Anthropic's newest flagship product](https://www.technologyreview.com/2026/06/30/1139987/claude-science-is-anthropics-newest-flagship-product/), June 30, 2026.
33. Claude Help Center, [Get started with Claude in Chrome](https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome).
34. Anthropic, [Donating Agent Skills to the Agentic AI Foundation](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation), October 22, 2026.
35. VentureBeat, [Claude Duet, a mobile and desktop AI agent that takes actions proactively](https://venturebeat.com/technology/anthropics-answer-to-muse-is-here-claude-duet-a-mobile-and-desktop-ai-agent-that-takes-actions-proactively), October 21, 2026.
36. heise online, [Claude Duet launches in 153 countries, but Europe must wait](https://www.heise.de/en/news/Claude-Duet-launches-in-153-countries-but-Europe-must-wait-11557199.html), December 11, 2026.
37. Anthropic, [Newsroom](https://www.anthropic.com/news): Introducing Claude Conjectures (December 17), Updating Claude's constitution (December 21), An update on independent evaluators (October 15) and Anthropic files S-1 with the SEC (October 26).
38. The Register, [Anthropic writes 23,000-word 'constitution' for Claude](https://web.archive.org/web/20260123042656/https://www.theregister.com/2026/01/22/anthropic_claude_constitution/), January 22, 2026.
39. Wikipedia, [Anthropic](https://en.wikipedia.org/wiki/Anthropic), section on September 2026.
40. Wikipedia, [Claude (AI): Mathematics](https://en.wikipedia.org/wiki/Claude_(AI)).
41. The New York Times, [Anthropic mathematician claims to have solved math's most famous problem](https://www.nytimes.com/2026/11/20/science/anthropic-ai-math-riemann-hypothesis.html), November 20, 2026.
42. Reuters, Anthropic buys Super Bowl ads to slap OpenAI for selling ads in ChatGPT, February 7, 2026, and Adweek, Anthropic makes Super Bowl debut, promising ad-free AI, February 4, 2026, as cited in Wikipedia, [Anthropic](https://en.wikipedia.org/wiki/Anthropic).
43. Anthropic, Statement from Dario Amodei on our discussions with the Department of War, February 26, 2026, as cited in Wikipedia, [Anthropic](https://en.wikipedia.org/wiki/Anthropic).
44. BBC News, [Trump has ordered government agencies to stop using Anthropic AI tools](https://www.bbc.com/news/articles/cn48jj3y8ezo), February 27, 2026.
45. CNBC, [Judge blocks Pentagon blacklist of Anthropic as supply chain risk](https://www.cnbc.com/2026/08/28/judge-blocks-pentagon-blacklist--anthropic-.html), August 28, 2026.
46. Ars Technica, [Court rules Pentagon can blacklist Anthropic for refusing to enable Claude features](https://arstechnica.com/tech-policy/2026/09/court-rules-trump-can-blacklist-anthropic-for-refusing-to-enable-claude-features/), September 2026.
47. BBC News, October 5, 2026, as cited in Wikipedia, [Anthropic](https://en.wikipedia.org/wiki/Anthropic).
48. Wikipedia, [Anthropic: Funding](https://en.wikipedia.org/wiki/Anthropic).
49. Anthropic, [Anthropic prices initial public offering](https://www.anthropic.com/news/anthropic-prices-initial-public-offering), November 18, 2026.
50. Anthropic, [Anthropic announces closing of initial public offering](https://www.anthropic.com/news/ipo-close), November 20, 2026, and Wikipedia, [Anthropic](https://en.wikipedia.org/wiki/Anthropic).
51. Wikipedia, [Anthropic: Copyright](https://en.wikipedia.org/wiki/Anthropic).
