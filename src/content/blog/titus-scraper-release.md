---
title: "titus-scraper: what people and the news are saying about a topic"
description: "A free, open-source tool that studies what people and the news say about a hashtag, topic or account, and writes a news-style report."
date: 2026-12-16T04:10:00Z
tags: ["Release", "AI"]
---

*Written in December 2026 for version 2.7.0.*

titus-scraper is now available, free and open source under the MIT license. You give it a hashtag (such as #BlackLivesMatter, #FixTheCountryNow or #MakeAmericaGreatAgain), a topic (such as "four-day work week") or a public account. It collects public posts and news articles about it, checks the data, analyses the text and writes a report that reads like a news story, with seven charts and its sources. It works as a skill for Claude and ChatGPT, as a plugin for Claude Code and Codex, and as a command-line tool for anyone with Python.

You can also use parts of it without installing anything. The titus-scraper pages on my website, [titusnyarkonde.com/tools/titus-scraper](https://titusnyarkonde.com/tools/titus-scraper/), let you analyse your own posts in your browser, plan a full study, look up every source it reads and watch a four-and-a-half-minute tour of every feature. The code is on GitHub at [github.com/Dr-Titus100/titus-scraper](https://github.com/Dr-Titus100/titus-scraper).

## Why I made it

I worked as a Data Analyst for KCB Bank, Rwanda (now BPR Bank, Rwanda) for about a year, from July 2020 to June 2021. My first project was to develop a social media reporting tool. The bank wanted to measure engagement on social media and how customers felt about their products and services. The only data available came from the customer care unit. It showed what customers usually called to complain or ask about. Each record was a customer care agent's summary of the call, in the agent's own words. Those summaries are hard to analyse, and a sentiment analysis on them would mostly measure the agents' tone. So we turned to social media data. We scraped comments and posts from the bank's social media accounts (mainly on X, formerly Twitter). We collected customer comments on the bank's posts, along with posts that tagged the bank or used its hashtags, and analysed them. We later built an R Shiny dashboard that scraped the data every week and reported the analysis, such as the sentiment of the posts. I enjoyed the project, and it gave me real hands-on industry experience.

Broadly speaking, researchers, journalists, students and organisations often want to know how a conversation is going. How many people are talking about a hashtag? Are they mostly for it or against it? What did the news report, and when did interest peak? Answering those questions usually means juggling several platforms, each with its own rules, then cleaning the data and running the analysis by hand.

Collecting public posts also comes with real duties. Each platform has terms of use, some data belongs to people who never expected to end up in a study, and a quote from an ordinary user can be searched back to its author. I wanted one tool that does the whole job and builds those duties into every step, so that the easy way to run a study is also the careful way.

## What changed since my days at KCB Bank?

Fast forward to now. With AI tools now widely available, I decided to turn my experience from KCB Bank into an open-source skill for Claude and ChatGPT, which is also usable by anyone from a terminal (or command line). The idea is to write a news-style report on any topic or hashtag. Think of it as an open-source AI news reporter. To my surprise, a lot has changed. Some websites and social media platforms that we once scraped easily now ban automated scraping or have an explicit policy against it. X (formerly Twitter) used to be one of the easiest to scrape, and there were even R and Python packages built just for it. Now X, LinkedIn, Facebook and TikTok all have strict policies against it. LinkedIn and Meta have even sued companies and individuals over data scraping. The best-known case, [hiQ Labs v. LinkedIn](https://www.proskauer.com/blog/hiq-and-linkedin-reach-proposed-settlement-in-landmark-scraping-case), ended in December 2022 with a $500,000 judgment against hiQ, which also agreed to stop scraping LinkedIn and delete the data it had collected. In 2022, Meta also won a court order that stopped a scraping-for-hire company called Octopus ([TechCrunch](https://techcrunch.com/2024/02/26/meta-drops-lawsuit-against-web-scraping-firm-bright-data-that-sold-millions-of-instagram-records/)). Many websites also have a robots.txt file that forbids automated scraping without permission. Facebook allows data collection for academic research, but the data has to be analysed on Facebook's own platform and can't leave it. YouTube forbids creating new metrics from its data. X allows collection only with an API key and permission, so collecting data from X now costs money. As of December 2026, [X's API](https://docs.x.com/x-api/getting-started/pricing) charges $0.005 for each post it returns, so 100,000 posts cost about $500. These restrictions became the biggest limit on titus-scraper. In the rest of this post, I explain how I worked within them. I wanted to build a useful tool while doing my best to avoid any violation that could lead to a lawsuit. I don't want to be on the wrong side of the law.

## What a study looks like

Each study gets its own folder, and it runs in four stages.

**1. Plan and approve.** The tool writes a short study plan (a protocol) and a list of the sources it will read. It records the ethics review, which can be approved, exempt, not research on people, or pending. Before any source runs, someone has to read that source's terms and approve it, and record what the approval rests on: your own reading of the terms, an ethics board's decision, the platform's written approval or a licence. A source without an approval never runs, and each website address needs its own approval.

**2. Collect.** It reads posts and articles only through the routes each source offers for machines: official APIs, public feeds and sitemaps. It goes at a polite pace. A practice run first lists every website it would contact. A source with a missing key is skipped, and the tool explains how to add it.

**3. Check and analyse.** A quality check shows what each cleaning step removed, any gaps in the dates, any failed requests and how much a few accounts or outlets dominate the data. Then the analysis runs (more on that below).

**4. Read, write and report.** Before it looks at any numbers, Claude/ChatGPT reads a packet of real posts and headlines, from the sources whose terms allow AI use. It then synthesizes/writes the story the way a news desk would and builds the report as a PDF, Word file, Markdown file, web page or LaTeX file.

With Claude, Claude Code, ChatGPT or Codex, you ask in plain words, for example:

> Use titus-scraper to study #BlackLivesMatter on Bluesky, Mastodon, GDELT and GhanaWeb over the last six months.

Claude/ChatGPT asks about the ethics review and the source approvals before it collects anything. You can also ask for a number of posts ("I need 100 posts") or for a Word file instead of a PDF.

## Where the data comes from

The tool reads social posts from Bluesky and Mastodon, and from YouTube and Reddit when you have the right approval from those platforms. Reddit plans to start removing access to its Data API on 12 January 2027, and the tool warns you before that date. For news, it reads GDELT (a free index of news headlines from about the last three months), the New York Times API with a key, the Guardian API under a licence from the Guardian, and the public sitemaps and feeds of 165 English-language news outlets in 80 countries and regions. You pick the countries. It also reads blogs on WordPress.com, any Really Simple Syndication (RSS) or Atom feed you give it, and any other site you name.

Some well-known platforms are missing on purpose. X, LinkedIn, Facebook and TikTok have no free official route to public posts, so the tool leaves them out, and the report says so. Threads and Instagram are blocked too, their APIs included, and so is Medium.

For every news outlet it knows, the tool keeps a record of what the outlet's terms and robots.txt say about automated reading and AI use, with the date someone read them. The record lives in a file anyone can open, `outlets.csv`. As of version 2.7.0, the 165 outlets fall into four groups:

- **Never contacted (20).** Their terms or robots.txt forbid automated reading, such as Reuters, AP, and the BBC.
- **Headlines only (78).** Their terms forbid AI use or data mining, so the tool reads only their headlines and keeps them away from the AI models and from Claude and ChatGPT.
- **Fully readable (61).** The skill/tool can collect their headlines, and their full articles once you approve each site for it. Only 20 of them have terms that allow AI use and no robots.txt rule against Claude and ChatGPT, so only those 20 reach Claude and ChatGPT by default.
- **Not yet reviewed (6).** Their sites block automated readers, so nobody could read their terms.

Items from outlets whose AI use is unknown still count in the numbers, but Claude and ChatGPT do not read them. Before it writes, Claude and ChatGPT will tell you how many news items they held back and ask whether to go ahead without them, check those outlets' terms first, or include them.

When it reads news sites, it follows each site's robots.txt (the file where a site says what automated readers may visit) and treats a site whose robots.txt can't be read as closed. It waits at least 10 seconds between requests to one site, checks for paywalls and stops all requests to a site that blocks it. Full article text comes only from sites you approve for it.

The [Sources page](https://titusnyarkonde.com/tools/titus-scraper/sources/) on my website lists every source, the key each one needs and every outlet by country.

## What the analysis covers

The skill/tool cleans the text, merges duplicate posts, keeps English posts and flags suspect accounts without dropping them. Then it measures:

- **Who is talking.** The number of unique accounts and outlets, the shares of original posts, replies and reposts, engagement and the websites people link to.
- **Tone.** Whether each post is negative, neutral, or positive, from a language model trained on tweets. When that model isn't installed, it uses VADER, a simpler word-based method. Every share comes with a 95% range (confidence interval), so you can see how sure the number is.
- **Emotion.** Seven emotions, from a separate language model.
- **Stance.** Whether each post is for, against, or neutral toward a target you name.
- **Topics.** The main themes in the posts, checked several times to see whether they hold up.
- **Distinctive words.** The words that set one group apart from another, such as supporters and opponents, or one platform and the rest.
- **Word and hashtag networks.** Which words tend to follow each other, and which hashtags appear together.
- **Main headlines.** Headlines grouped into stories across outlets and ranked by how many outlets ran them.
- **Robustness.** The headline numbers recomputed nine ways, such as originals only, without suspect accounts, or without the top five outlets, to show whether a finding depends on a small part of the data.

The AI models skip items from outlets whose terms or robots.txt forbid AI use, and YouTube items unless YouTube has approved it. 

**Note:** A "suspect account" is one that behaves like a bot, a spam account, or part of a coordinated campaign. Examples are an account that posts far more than a person normally would, or many accounts posting the same text. The skill/tool can't be sure these are fake, so it doesn't delete them. Deleting real people by mistake would bias the results too. Instead, it puts a flag (a label) on those accounts. The main results include everyone. Then one of the robustness checks recomputes the headline numbers without the flagged accounts. If the results barely change, suspect accounts aren't driving the finding. If they change a lot, the report says so.

Labels from a language model are estimates, so the tool also sets up a check by hand, done by two real people, such as you and a colleague or two research assistants. It works in three steps:

1. **Label.** The tool picks a sample of posts, and each person labels them by hand (for example, as negative, neutral, or positive). They work separately, so neither sees the other's answers.
2. **Compare.** The tool measures how well the two people agree, beyond what chance would give. If two people can't agree on a post's tone, a model's label for it isn't reliable either.
3. **Correct.** The human labels become the answer key. The tool checks how often the model got each post right and adjusts the model's shares for its usual mistakes. For example, a model that labels too many posts as negative gets its negative share lowered.

A measure the model gets right often enough goes into the report. One that is only fair comes with a warning, and one that scores too low stays out of the story. The skill/tool offers this check before it writes the report. You can skip it, and the report then says that nobody checked the model's labels by hand.

## The report

The report opens with a news-style post: the main finding, the main stories, the storylines, what the news reported, where people stand, a summary, the limits, and the ten most relevant sources. Every report has seven charts:

- **Volume.** Posts per day, week or month, with the peaks and the news behind them.
- **Word cloud.** The most used words.
- **Top terms.** The most used words, counted by how many posts and articles use each one.
- **Word network.** Arrows from each word to the words that often follow it.
- **Hashtag map.** Which hashtags appear together, grouped into communities.
- **Tone by platform.** The share of negative, neutral, and positive posts on each platform.
- **Tone over time.** Average tone per day, week or month.

Each chart has a caption and a plain explanation built from the data. If you want every table, the methods and every source with its link, you can ask for the full analysis report too.

You can also compare two to four topics, such as #BlackLivesMatter and #MAGA. The tool runs each one as its own study with the same sources, dates and settings, then sets them side by side: how big each conversation is and when it peaks, how the tone and stance differ, and where the two meet, such as items found by both searches, shared hashtags, and outlets that covered both.

## How it protects people

The tool reads public material only. It never logs in for anyone, never gets around a paywall, a rate limit or a block, and never ignores robots.txt.

Since version 2.7.0, a permission table decides, step by step, what the tool may do with each item: count it, include it in the statistics, run the AI models on it, let Claude/ChatGPT read it, transcribe it or list it as a source. Every step checks the table before it runs. You can also limit an approval to some steps, for example counting and statistics only.

Reports name and quote public figures, organisations and outlets, with a link. They paraphrase ordinary users and leave out their names, because a quote can be searched back to the person who wrote it. The tool doesn't store the display names of social accounts unless you ask it to. If someone asks to be removed, one command deletes their posts from every file built from them. Before a report goes out, the tool also drops linked posts that were deleted after collection, and collected items expire after the retention period, which is 365 days unless you set another. Guardian items are deleted after 24 hours, as the Guardian's terms require. Only an aggregate folder, with no handles, names, links or post text and with counts under 10 hidden, is meant to be shared.

## Your responsibility as a user

Sites marked as allowed in the outlet register were allowed on the release date of version 2.7.0, based on their terms and robots.txt on the date each row shows. Terms, robots.txt files and AI-use rules change. Before you collect from a site, confirm that it still allows automated collection. If it doesn't, get written permission from the site or the rightsholder first. The developer of this skill/tool takes no responsibility for collection from sites that don't allow it, or for any other misuse of the tool.

## Try it on titus-web

Two parts of titus-scraper run right on my website, in your browser. Nothing you paste or upload leaves your computer.

- **[Try it](https://titusnyarkonde.com/tools/titus-scraper/try/)** analyses posts you paste or a CSV file you open. It shows how the search terms match each post, the tone with 95% ranges (confidence intervals), the most used words and hashtags, a word cloud, the word network and posts over time. A sample of 34 made-up posts about bike lanes in an imaginary city lets you see it work before you use your own data.
- **[Plan a study](https://titusnyarkonde.com/tools/titus-scraper/plan/)** asks for your topic, sources, countries and dates. It gives you every command for the study, a checklist of the approvals and keys you need, and a request you can paste into Claude or ChatGPT.

The full collection still runs on your own computer. Each source has its own terms, keys and approvals that belong to the person running the study, and the larger language models are big downloads.

## How to install it

The simplest way is to give Claude, Claude Code, ChatGPT, or Codex the repository link, https://github.com/Dr-Titus100/titus-scraper.git, and ask it to install the skill. It does the installation, or walks you through any step it can't do itself.

You can also install it yourself:

- **Claude and ChatGPT.** Download `titus-scraper.zip` and upload it as a skill.
- **Claude Code and Codex.** Add the repository as a plugin marketplace and install the plugin.
- **Command line.** Clone the repository and install the Python packages. It needs Python 3.10 or newer. A built-in self-test runs every part of the tool on practice data and writes a sample report.

The [Install page](https://titusnyarkonde.com/tools/titus-scraper/install/) has the steps for each one. Claude's and ChatGPT's code environments (their sandbox) can limit which websites the tool reaches, so for a full study, Claude Code, Codex, or the command line on your own computer works best.

## Feedback

Open [Try it](https://titusnyarkonde.com/tools/titus-scraper/try/) and load the sample posts, or plan a small study on a hashtag you follow. If a source fails, a number looks wrong or a step is hard to follow, open an issue on [GitHub](https://github.com/Dr-Titus100/titus-scraper/issues) with what you ran and what you expected.
