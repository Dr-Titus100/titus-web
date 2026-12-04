---
title: "titus-humanizer: plain rewrites that keep every fact"
description: "What the free titus-humanizer skill changes, what it leaves alone, how it scores text and four ways to use it."
date: 2026-11-13T20:00:00Z
tags: ["Release", "AI"]
---

*First written on November 13, 2026, for v1.3.0, and updated on December 4, 2026, for v1.5.0.*

titus-humanizer is now available, free and open source under the MIT license. It's an editing skill for Claude and ChatGPT that edits text so it reads like a careful, plain-spoken person wrote it. It keeps every fact, number and name from the original, strips hidden characters before it starts, and gives the text an AI-habit score from 0 to 1 before and after the edit, so you can see what changed. By default it edits lightly and keeps every sentence that already works. It can also review a draft, give feedback without rewriting, write in short and simple words, check word rarity, paraphrase, and fit a text to an exact or maximum length. Every mode works on pasted text or on a PDF, Word, Markdown or LaTeX file.

The latest version is v1.5.0. The code, the rules and the tests are on GitHub at [github.com/Dr-Titus100/titus-humanizer](https://github.com/Dr-Titus100/titus-humanizer), and you can try it without installing anything at [titusnyarkonde.com](https://titusnyarkonde.com/tools/titus-humanizer/).

<img src="../../media/titus-humanizer-promo-highlights-v1-5.gif" alt="Highlights from the titus-humanizer tour: a rewrite with its patterns marked, the AI-habit score for a sample email, a story before the rewrite, the six modes, the file types it works on and the install steps" width="720" height="405" style="height: auto" loading="lazy">

## Why I made it

I've been working as an AI trainer for months now, and I've learned a lot about what makes AI models sound robotic. I can spot a lot of AI-written text by eye, sometimes after reading just the first few sentences. The truth is that people sometimes sound the same way and write like robots too. For instance, phrases such as "I hope this helps" and "Let me know if you have any questions" are usually classified as chatbot lines, but humans write these exact phrases all the time in emails and chats. No wonder AI detectors return so many false positives. So I decided to add my voice and help people write plainer, better text.

A lot of writing now passes through an AI model at some point, and readers have learned to spot the result. The signs are familiar: an em dash in every other sentence, "It's not just a tool, it's a movement", "In today's fast-paced world", "plays a vital role", a closing offer to help further. Each one is small. Together they make a paragraph feel generic, and they make a reader trust it less.

Many tools that promise to fix this swap words for synonyms. That leaves the structure in place, and the structure is often the bigger problem. The StoryScope study (Russell, Rajendhran, Pham, Iyyer and Wieting, COLM 2026) shows how much. The researchers took 10,272 human-written short stories, had five models write a story from the same prompt as each one, and compared the two sets. A classifier that saw only narrative choices, with all style features withheld, separated AI stories from human ones at 93.2% macro-F1. When Gemini rewrote 278 of its own stories to remove clichés, purple prose and redundant explanation, detection fell only from 95.5% to 93.9%. Polishing the sentences left the story choices in place.

So titus-humanizer works at three levels: the word, the sentence and, for stories and reflective writing, what the text chooses to say.

## Light edits by default

Since v1.4.0, the skill edits lightly unless you ask for more. It keeps each sentence that already follows the rules, along with your word choices, hedges, opinions, order of ideas and paragraph breaks, and changes only the wording that breaks a rule. Ask for a full rewrite ("Rewrite this fully"), or say a model wrote the draft, and it rewrites in plain wording from start to finish. The report says which kind of edit it made.

The skill never invents details, so a vague draft stays vague unless you supply facts. After the report, it asks two or three short questions about details only you know, such as "How many students used the room last term?", and folds your answers into the next pass.

## What it does

Every edit runs through the same five steps.

**1. Hidden-character cleanup.** Text copied from AI tools, PDFs and web pages often carries characters you can't see, such as zero-width spaces, byte-order marks, text-direction controls, odd spaces and look-alike letters like a Cyrillic "а" inside an English word. They break search, spell-check and word counts. The skill removes them and leaves emoji, other alphabets, code, links and file paths alone. Quoted text belongs to the author, so the skill never touches it. However, the cleanup still removes hidden characters inside a quote because they aren't part of the quoted words.

**2. Six hard rules.** These patterns never appear in the output:

- em dashes, semicolons, dashes used as a break between clauses, and dots, bars or arrows between items on one line
- "it's not X, it's Y" framing and its variations
- command-style titles on slides and reports
- slogans such as "One team. One vision."
- hedges such as "illustrative" or "directional" on real numbers
- chatbot lines such as "I hope this helps" and "Let me know if you have any questions"

Without dashes and semicolons, text can slide into commas and periods alone, so the skill also uses the other plain marks where they fit: a real question, parentheses for an aside and a colon before a list. Date ranges such as "Jul 2020 – Jun 2021" and bullets at the start of a line pass these rules, so resumes keep their layout.

**3. Judgment calls on wording.** Weak wording falls into five categories: awkward, flowery, vague, unnecessary and illogical. Each comes with a test, such as "would you say this out loud to a colleague?" Passive voice is now a judgment call too. The skill names who acted when the passive hides it, and it keeps the passive where the genre expects it, as in a methods section or a lab report. It also cuts inflated significance ("a pivotal moment"), promotional tone, unnamed authorities ("experts say"), stock AI vocabulary such as "delve", "leverage" and "seamless", and habits such as canned openings and endings. That includes two habits AI rewrites have picked up in place of the old ones: tails such as ", which shows how much we care" and offer closings such as "I'm happy to walk you through the numbers". The skill keeps your real hedges and reactions, such as "I think" or "probably", and cuts only stacked hedges and empty filler.

**4. Story-level patterns.** For fiction, personal statements, essays and speeches, it applies what StoryScope found. AI stories tend to state their moral (77% of AI stories against 52% of human ones), show emotion through stacks of body sensations (81% against 38%), lean on smell (82% against 57%) and resolve the ending through the hero's choice and inner acceptance. The skill cuts the stated lesson and drops decorative smells and weather that mirrors the mood. It replaces a stack of body sensations with the feeling in your own words, tied to an action or detail already in the draft, and it avoids a bare one-line "She was afraid.", which has become a rewrite habit of its own. Bigger changes, such as adding a subplot or reordering events, change the story itself, so it suggests those and makes them only when you ask. It never invents events, characters or references.

**5. An AI-habit score from 0 to 1.** A Python script, which uses only the standard library, scores the original and the edit. Most of the score comes from how densely the text uses the patterns above. Sentence rhythm, repeated sentence openings and word variety make up the rest, and resumes and slides skip the rhythm part. Scores of 0.60 and up count as high. The report also lists any hard-rule pattern left, checks the rhythm of the edit (in about every 100 words, at least one sentence under 6 words and one over 25, and no three sentences in a row of about the same length) and gives the share of your words the edit kept. The skill takes a second pass only when a hard-rule pattern is left. When none is left but the score is still high, it says so and asks whether you want a second pass.

## Modes you can ask for

With no mode named, the skill does its default: a light edit, hidden-character cleanup and the AI-habit score before and after. It has seven modes. Each one applies only to the request where you ask for it, unless you ask the skill to keep it on.

- **Review.** Ask "Does this sound like AI?" or "Review this", and it gives the score, then lists each problem with the exact words, where they are, the category and a plainer version. It rewrites nothing and notes what already works. Bring back a revised draft, and it gives the old and new scores and says which problems are fixed, which remain and which are new.
- **Feedback.** It quotes each problem and asks a question you can answer, with no replacement wording, so you can revise the text yourself.
- **Short and simple.** Small words, short sentences, no filler and lists of three bullets at most, for text that has to be easy to read. Short sentences may not suit formal writing but they are easy to understand.
- **Word rarity check.** It reports the share of words outside the 5,000 most common English words, before and after an edit, and lists the less common words the edit dropped, so the skill can put your own exact words back. On its own, the check reports and changes nothing. The word list comes from wordfreq by Robyn Speer.
- **Rare-word boost.** For a text of 100 words or more with under 8% rare words, it swaps vague common words for exact, less common ones, aiming for about 14% of rare words and stopping by 20%. It changes at most one word per sentence, never uses AI vocabulary and lists each change so you can undo it.
- **Paraphrase.** It restates a text in new words and a new order, much like QuillBot, and keeps every fact, number, name and citation. It adds no claims, follows the hard rules and avoids words that paraphrasing tools favor, such as "utilize" and "enhance". A paraphrase usually keeps 40% to 70% of the original's words in order.
- **Target length.** It edits, rewrites or paraphrases a text to an exact length or under a limit, in characters (with or without spaces), words or pages. It cuts padding before facts and never invents content to reach a longer target. For pasted text, a page is about 500 words, or 250 if double-spaced. For a Word, LaTeX or PDF file, it uses the document's real page count.

Every mode also works on files. Give it a plain text, Markdown, LaTeX, Word or PDF file, and it gives back the same kind of file with its formatting, markup and LaTeX commands kept. A PDF comes back as a Word or Markdown file, since a PDF can't be edited in place.

## What it leaves alone

Some text isn't yours to rewrite. Quotations, block quotes and dialogue keep their exact wording and punctuation, whoever wrote them. The skill changes only the words outside a quote. If a quote has a problem, the skill leaves the quote alone and points out the problem in its notes. The score leaves quoted text out too, so a quotation full of AI phrasing doesn't count against your edit. Code, file paths, links and emoji also come through unchanged, and the score skips them, so a word such as "robust" inside a link doesn't count.

The report tells you this happened. When the text has quotations, code, paths, links or emoji, it adds a line such as "Left as-is: 3 quotations". If the edit changed any of them, a "Changed in the rewrite" line says which ones to restore.

## An example

Here is a short email with AI patterns both around and inside its quotations:

> I hope this message finds you well! I wanted to reach out to touch base regarding last week's feedback session, which was facilitated by our support team. The feedback underscores a pivotal moment for our scheduling tool, highlighting the need for a more seamless experience.
>
> Dr. Mensah wrote in her survey, "Our front desk told me, 'The new booking screen is robust; it just takes three clicks too many.' I agree with them." Moreover, she added that "the reminder texts are a game-changer — patients actually show up."
>
> Our account manager, Priya, summed it up in the debrief: 'When Dr. Mensah said "three clicks too many," she meant the reschedule flow, not the first booking.' It's not just a usability issue — it's a testament to how deeply rooted our workflows are in the clinic's day.
>
> In conclusion, the team is committed to leveraging these insights to elevate the experience. Please let me know if you have any questions!

A model wrote most of this email, so I asked for a full rewrite:

> Our support team ran a feedback session last week, and the main finding is that the scheduling tool takes too many steps.
>
> Dr. Mensah wrote in her survey, "Our front desk told me, 'The new booking screen is robust; it just takes three clicks too many.' I agree with them." She also wrote that "the reminder texts are a game-changer — patients actually show up."
>
> Our account manager, Priya, summed it up in the debrief: 'When Dr. Mensah said "three clicks too many," she meant the reschedule flow, not the first booking.' The extra steps are in rescheduling. The team will use this feedback to cut them.

And the report under it:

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

The greeting, "underscores a pivotal moment", "Moreover", the "not just X, it's Y" line and the closing offer are gone. The three quotations, nested quotes included, came through word for word, semicolon and em dash intact. A light edit of a draft you wrote yourself would keep far more of your words than 27%.

## Four ways to use it

You don't need Claude or ChatGPT to start.

- **The Checker** at [titusnyarkonde.com](https://titusnyarkonde.com/tools/titus-humanizer/checker/) scores any text, marks each pattern where it appears and removes hidden characters. It runs in your browser with no account, and your text never leaves your computer.
- **The Rewrite page** sends your draft and the full rulebook to Gemini, Claude or OpenAI with your own API key, then scores the original and the result. You can ask for a light edit, a full rewrite, a paraphrase, a review or feedback only. Google's free tier costs nothing, though Google may use free-tier text to improve its products.
- **Any chatbot.** Copy the rulebook from the site into Gemini, Copilot, Perplexity or whatever you already use, and ask it to humanize your text. A short version fits assistants with message limits.
- **Install it.** The simplest way is to give Claude, Claude Code, ChatGPT or Codex the repository link, https://github.com/Dr-Titus100/titus-humanizer.git, and ask it to install the skill. Each release also includes `titus-humanizer.zip`, which you can upload in claude.ai under Plugins > Skills or in ChatGPT under Plugins > Skills. In Claude Code, it installs as a plugin:

```
/plugin marketplace add Dr-Titus100/titus-humanizer
/plugin install titus-humanizer@titus-humanizer
```

Codex installs it as a plugin too:

```
codex plugin marketplace add Dr-Titus100/titus-humanizer
codex plugin add titus-humanizer@titus-humanizer
```

The README has the full steps for each, plus a Custom GPT setup for plans without skills. A Custom GPT now takes three Knowledge files: the rules, the script and the word list for the rarity check.

Once installed, you use it by asking:

- "Humanize this:" followed by your text returns a light edit, the short report and two or three questions about details.
- "Rewrite this fully" returns a full rewrite in plain wording.
- "Rewrite this and tell me what you changed" adds a list of changes.
- "Does this sound like AI?" returns a review that quotes each problem, names its category and gives a plainer version.
- "Give me feedback only" quotes each problem with a question that helps you fix it yourself.
- "Here's my revised draft" after a review returns the old and new scores and says which problems the revision fixed, which remain and which are new.
- "Keep it short and simple" returns short sentences in small words.
- "Check word rarity" reports the share of less common words before and after an edit.
- "Use less common words" swaps vague common words for exact ones and lists each swap.
- "Paraphrase this" restates the text in new words and keeps every fact.
- "Cut this to 1,000 words" or "Make it exactly 500 characters" fits the text to that length.
- Any of these with a PDF, Word, Markdown or LaTeX file attached gives the same result back as the same kind of file, with its formatting kept. A PDF comes back as a Word or Markdown file.
- "Do a deeper rewrite of this story" allows the structural changes.

## What the score measures

The AI-habit score counts the AI-writing patterns this skill targets, so a lower score means plainer, better writing. However, a low score doesn't prove a person wrote the text. titus-humanizer is a humanizer skill. It isn't an AI detector, and the score isn't the output of GPTZero, Turnitin, or any other detector. The cleanup removes invisible characters, but it does not remove file metadata. This skill does not target AI watermarks, but it can help reduce them. AI watermarks are invisible to the eye and build up statistically throughout the text, so they are hard to target. A text can look completely normal and still contain AI watermarks, and the only way to fully detect them is with a detector that knows the AI company's secret key.

## How it's tested

The repository has 141 automated tests that run on Python 3.9 and 3.13 with every change. They include resume, prose, paraphrase and length examples with stored before-and-after output, so any change to the script shows up as a diff. They also check that plain human writing scores low, that dates and bullets on a resume pass, that every quotation in an original survives word for word in its rewrite, and that a light edit keeps at least 85% of a plain draft's words. Newer tests build small Word and PDF files to check reading and page counts, and cover the rarity and length checks.

The quote detection misses two very rare cases: three levels of nested quotes that reuse straight double quotes, and an inch mark inside a quotation. In both, part of the quote may count toward the score, and the edit still leaves the quote untouched. The README lists both.

## Sources

The rules draw on professional writing standards for editing AI-generated text, Wikipedia's [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing), which the skill paraphrases, and the [StoryScope](https://arxiv.org/abs/2604.03136) study. All of the skill's examples are original. The word list for the rarity check comes from [wordfreq](https://github.com/rspeer/wordfreq) by Robyn Speer, shared under the [Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/) license.

## Feedback

Paste a draft into the [Checker](https://titusnyarkonde.com/tools/titus-humanizer/checker/), or install the skill and ask it to humanize something you wrote this week. If an edit drops a fact, misses a pattern or flags something it shouldn't, open an issue on [GitHub](https://github.com/Dr-Titus100/titus-humanizer/issues) with the draft and what you expected. Those before-and-after pairs help me improve the rules.
