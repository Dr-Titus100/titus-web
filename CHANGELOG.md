# Changelog

Notable changes to the titus-web site, newest first. The site has no version numbers, so entries are grouped by date.

## 2027-01-02

- The Tools menu shows Overview at the same size as the tool names.
- The Rewrite page starts on Gemini on every visit. The key and model saved for each provider stay.
- The copy cards on Any chatbot and the before and after cards rise on hover too.
- Job Script Helper buttons are round pills like the rest of the site.
- The blog lists posts three to a row on wide screens.
- The About page lists six areas of work, with a link to each tool.
- The titus-scraper pages say Claude or ChatGPT wherever the assistant reads or writes, in all three languages. The Sources tab's first status reads "Read by Titus".
- Cards that show content or open a page rise a little under the pointer, across the site. Cards that hold a form or a tool stay still. Arrow links such as "Read the post", "Try the Checker" and "Show details" get a blue underline on hover.
- On the Job Script Helper pages, every button and module pill starts as an outline with a blue edge and fills blue only on hover or when pressed, so none looks selected at first.
- The Job Script Helper overview says "A shared link keeps your settings in the address itself."
- The logo in the menu has a gold ring like the photos on the Home and About pages. On the Home page the ring turns the same blue as the line under the current page in the menu.
- An appearance button beside the language button offers Match my device, Light mode and Dark mode in all three languages. The site follows the device until a visitor picks Light mode or Dark mode, and that choice is kept in local storage as `theme`. The Privacy page lists it.

## 2027-01-01

- The menu shows Titus's TNN logo in place of the TN letters, and the browser tab and home screen icons use the logo instead of his photo. `scripts/make-icons.mjs` makes them from `src/assets/brand/logo.jpg`.
- Job Script Helper now loads the app's v0.5.1 release. The Write page starts on Any cluster instead of Borah, every drop-down shows an arrow, and the section labels are bolder.
- The chatbot's backup answers, used when Claude is unavailable, now cover Job Script Helper in English, Spanish and French, and the answer about Titus's tools lists four projects. Chat questions about it are labelled Job Script Helper on the review page.
- Job Script Helper now has a card on the Home and Tools pages, a column in the Tools menu and the footer, a search quick link, a group on the site map, a section on the Privacy page and a place in the chatbot's fact sheet. The Home page shows its four tool cards in two columns.
- Job Script Helper has four pages under Tools, in English, Spanish and French: Overview, Write a script, Explain my script and Clusters. The Write and Explain pages load the app from its v0.5.0 release, pinned by checksum in `games.config.json`, and the app takes the site's light and dark colours. The Write page has a reviews box with stars and a favorite cluster. Links from the Tools page and the menus come in a later change.
- On the Rewrite page, Model is now a drop-down with every suggested model for the chosen provider. Another model, at the end of the list, opens a box to type any other model name. Gemini and its first model are still the default.

## 2026-12-31

- The chatbot, the translations and Humanize now share one Claude spending limit of $10 a month, set as `CLAUDE_MONTHLY_USD` in `wrangler.jsonc`. Before, Humanize had its own $10. The Chats admin page shows the total and each part.
- The chat's Yes and No pills, and the message form's Send and Cancel pills, now share the site's outlined look and fill in blue on hover. None starts filled.
- "Send Titus a message" is a new suggested question in the chat. It offers the message form in the chat, with a link to the contact form.
- The Checker has a new Humanize it panel under the paste box. It runs titus-humanizer with Claude in seven modes (Light edit with an optional full rewrite, Review, Feedback, Short and simple, Rare-word boost, Paraphrase and Target length) and streams the result in. Rewrites come with Copy and Show changes buttons and the score before and after. The Word rarity check runs in the browser and sends nothing. The Privacy and Terms pages have new Humanize sections in all three languages, and the Humanizer footer note now mentions it.
- The Worker has a new `/api/humanize` route for the Checker page, which a later change will connect. It runs the titus-humanizer skill with Claude Opus 5.6 in the Default, Review, Feedback, Short and simple, Rare-word boost, Paraphrase and Target length modes and streams the result back. Each visitor gets 5 runs a day, texts can be up to 1,000 words and the runs have their own $10 monthly spending limit, separate from the chatbot's. Each run is saved for review with emails and phone numbers blanked.
- On a laptop, the row of tabs on each tool's pages (Humanizer, Scraper and Sankofa Snake) now starts directly under Tools in the top menu, so the first tab lines up with it.
- The README now describes the new top menu, the search and how to keep a page out of it, the Scraper, Sankofa Snake and Book a call pages, and how to move a page with `worker/moved.js` so old links keep working.
- A search button now sits in the top menu on every page, before the language picker. It opens a panel with a search box and nine quick links. Results appear as you type, in the page's language, with up to eight pages, a short excerpt and the section each page belongs to. The arrow keys move through the results and Escape closes the panel. Pagefind builds the index at build time and the search runs in the browser, so nothing typed leaves the visitor's device. The Privacy page says so in all three languages.
- The top menu now has five items: Tools, Blog, Experience, About and Book a call. On a laptop, resting the pointer on Tools opens a full-width panel with the Overview and a column for each tool's pages, and the page behind it dims. A tap or Enter opens it too, and a second one goes to the Overview. On phones and upright tablets, Tools opens a second screen in the menu with a Back button. The page you're on is bold and underlined in blue inside the panel.
- Sankofa Snake's pages moved from `/games/sankofa-snake/` to `/tools/sankofa-snake/`, in English, Spanish and French. Every old address redirects permanently to the new one, keeping any `?seed=` or `#section`, and the old github.io address forwards straight to the new pages. The game's reviews and leaderboard keep their post key, `games/sankofa-snake`, so nothing stored is lost.
- The wording check now also fails the build if any page links to an old `/games/sankofa-snake/` page.

## 2026-12-29

- A chatbot review page at `/admin/chats/`, opened with the same admin token as comment moderation, lists every saved question and answer, newest first. It filters by what happened (couldn't answer, marked not helpful, messaged Titus, fixed answers, Claude errors), by intent, by language and by words, shows this month's Claude spending, downloads the matching rows as a CSV file and deletes chosen rows after a second click.
- Yes and No buttons under each chat answer let visitors mark it helpful or not. Only the browser that got the answer can mark it.
- `tests/chat/questions.json` holds test questions in all three languages, and `scripts/chat-test.mjs` runs them. The free check runs in CI. A manual workflow, Chatbot answers, asks Claude each one with the built fact sheet.
- The chatbot is called Kojo, and its greeting says so in all three languages.
- A chat button now sits in the bottom right corner of every page on titusnyarkonde.com, in English, Spanish and French. It suggests three questions, turns site paths in answers into links, and keeps the conversation in session storage while the visitor moves between pages. Start over clears it.
- When the chatbot can't answer, the window offers to send Titus a message, with the Turnstile spam check, or points to the contact form.
- The Privacy and Terms pages have new chatbot sections in all three languages.
- The Worker can answer chatbot questions at `/api/chat`, ready for the chat window that comes next. Claude (Claude Haiku 5.5) answers from a fact sheet the build writes from the site's English pages, in the visitor's language, and labels each question with an intent such as Booking or Hiring. Each visitor can ask 25 questions an hour, and Claude spending stops at $10 a month.
- When Claude can't answer (no API key yet, the monthly limit is reached or the service fails), about 70 fixed answers in English, Spanish and French reply instead, matched by keywords.
- Questions about salary, visas and immigration, LGBTQI+ topics, politics or any government get a fixed reply, and Claude isn't asked.
- Every question and answer is saved with its intent, page, language, time and cost, with email addresses and phone numbers blanked. Nothing is deleted automatically.
- Visitors can send Titus a message from the chat when it can't answer (`/api/chat/message`). It reaches him by email with the question that led to it.
- `docs/chatbot-setup.md` covers the API key and the optional settings.

## 2026-12-28

- The site has a Book a call page at `/book/`, in English, Spanish and French, with a link in the menu, the footer and the site map. Visitors pick a length, a day and an open time, then Google Meet, Zoom or Microsoft Teams, and give their name, email, topic and two optional answers. Titus gets an email with Approve and Decline links. When he approves, the meeting goes on his Google Calendar and Google emails the invitation to both of them. Each invitation has a cancel link. The Zoom and Teams choices show only once their links are saved as Worker secrets.
- The Privacy and Terms pages have new booking sections, in all three languages.
- The build tries a skill file again, up to three more times, when GitHub answers that it is busy (a 503 or 429), so one busy moment no longer fails the build.
- When Titus declines a request, he writes a reason, and the visitor gets it by email from his Gmail in the language they booked in. The Google sign-in now asks for permission to send email (`gmail.send`), which can send mail but can't read any.
- The Worker can now list open meeting times for the coming Book me page, at `/api/booking/slots`. It reads busy times from Titus's Google calendars, takes away bookings made on the site, and keeps to his hours: Monday to Saturday from 8 am to 5 pm Boise time, at least 48 hours ahead, no more than a month ahead, with 10 minutes between meetings and at most 3 bookings a day. Meetings last 15, 30, 45 or 60 minutes. Nothing on the site links to it yet.
- The database has a bookings table, ready for the booking form. The Worker never deletes its rows.
- `docs/booking-setup.md` and `scripts/google-calendar-auth.mjs` cover the one-time Google Calendar setup.

## 2026-12-23

- On phones, buttons no longer stay filled in after a tap. The "Read the transcript" button under each video now goes back to its outline when the transcript closes, as it does on a laptop. The filled look now shows on hover only where there is a mouse or trackpad, and on keyboard focus everywhere.

## 2026-12-17

- Every page shows a round crop of Titus's photo as the browser-tab icon in place of the "T" logo. The home-screen and web app icons use the photo too. `scripts/make-icons.mjs` now makes all the icons from `public/images/titus.jpg`.
- The footer column headings (Humanizer, Scraper, Sankofa Snake, Work and writing, About Titus, Professional profiles and Social media) are bold, in all three languages.
- The Mercor entry on the Experience page no longer mentions more than 100 hours of work, in all three languages.
- Links on the Spanish and French Tools, About, Experience and Privacy pages now go to the Spanish and French tool and game pages. They still went to the English pages from before those pages had translations. The Privacy page also uses the translated tab names for the game.
- The source notes at the end of the Spanish and French Microsoft 365 outage post are translated. The titles of the articles stay in English.
- Large numbers on the French "Any chatbot" page and in the French Scraper results use an ordinary space, so the copy check and the humanizer rules hold.
- The translation check now also fails the build when a Spanish or French page links to an English page that has a translation.

## 2026-12-16

- The other 15 posts are in Spanish and French too, so every post on the blog now has all three languages. That includes the short story "The exercise book" and the Sankofa Snake and titus-humanizer release posts. Code, commands and the humanizer's sample email and report stay in English.
- The Spanish and French home pages and site maps no longer say that some posts are in English only. The Tamale course project post links to the translated rain records post.
- The build now fails if an English page has no Spanish or no French version. The comments admin page is the one exception, because only Titus uses it.
- The blog list, the tag filter, the post pages and the comment form are also in Spanish and French. A post without a translation yet stays in English on those lists, with a label that says so, and links to the English post. The tag in the address stays the same in every language, so a filtered list survives a switch of language.
- The 15 newest posts are in Spanish and French, from "Your next coworker may be AI" to the titus-scraper release post. The sources they cite stay in English, and each post says so. Comments on a translated post are the same thread as on the English post.
- Each language has its own RSS feed. The English feed at /rss.xml lists every post, and /es/rss.xml and /fr/rss.xml list the posts in those languages.
- The Spanish and French home pages and site maps show the translated post titles. The Spanish and French Tools pages no longer say the tool pages are in English only.
- The four Sankofa Snake pages (About the game, Play game, How to play and Teaching) are also in Spanish and French. The game's own screens and the review form stay in English for now, and each page says so.
- The Teaching page has its six lessons, questions, answers and projects in Spanish and French for all three programming languages. The code, file names and code comments stay in English. The browser labs write their messages and the daily challenge in the page's language.
- The Sankofa Snake live demo has Spanish and French subtitles, which turn on only on those pages.
- The seven Scraper pages (Overview, How to use, Terminal, Plan a study, Try it, Sources and Install) are also in Spanish and French. Each says the tool analyses English posts and news. Commands, code, the sample posts and the text from the tool's policy files stay in English.
- Try it and Plan a study write their results, checks, worked study and request for Claude in the page's language. Spanish and French pages write decimals with a comma.
- The Scraper tour and the live demo have Spanish and French subtitles, which turn on only on those pages, and the transcripts follow the page's language.
- The five Humanizer pages (Overview, Checker, Rewrite, Any chatbot and Install) are also in Spanish and French. Each says the score works on English text. The pattern names, the examples, the sample text and the scoring script's report stay in English.
- The Humanizer demo video has Spanish and French subtitles. They turn on only on the Spanish or French page and sit at the top of the picture, clear of the English captions in the video. The transcript under the video follows the page's language.
- The Checker and Rewrite messages, the score ring, the demo labels and the tool tabs follow the page's language. Spanish and French pages write the score with a comma, as in 0,80.
- The Home, About, Experience, Tools, Privacy, Terms and Site map pages are also in Spanish (under /es/) and French (under /fr/). English stays the default. A language switcher in the menu links each page to its other versions, and it never redirects anyone. Each page sets its language and lists the other versions for search engines, and the sitemap links them too.
- The menu, footer, contact form, copy messages and the new-tab note follow the page's language. Links from a Spanish or French page go to the Spanish or French version where one exists, and to the English page everywhere else.
- The Spanish and French Privacy and Terms pages say the English version applies if a translation differs.
- The page-not-found page adds a line in Spanish and in French.
- The footer columns Elsewhere and Socials are renamed Professional profiles and Social media.
- The Experience page shows Titus's Gold level in Mercor's 2026 review: top 8% of paid experts, top 9% in Data Analysis and top 10% in the United States, with more than 100 hours of work.
- The About page intro says the tools help people check and remove an AI or robotic tone from their text.
- The titus-scraper GIF has a new file name, so browsers that saved the old GIF load the new one on the home page and the Tools page.
- The Scraper Overview has Titus's new promo video (5 minutes 46 seconds) and its transcript, and the Terminal tab has the new live demo (6 minutes 30 seconds) and its transcript. Both come in 1080p and 720p with new posters.
- The titus-scraper card on the Tools page and the home page shows the new promo GIF.
- The footer on every page has a faded, blurred photo of Titus at his doctoral graduation behind its text, with a wash of the footer colour over it so the links stay readable in light and dark mode.
- The footer has a new Social media column with links to Titus's Facebook, TikTok and Instagram profiles.

## 2026-12-13

- The site uses titus-scraper v2.7.0, pinned by tag with checksums for SKILL.md and the script.
- The Sources tab has a new table from the tool's permission file: for each reason an item can carry, what counting, statistics, the models, the embeddings, Claude, transcription and the source list may do with it. The outlet labels and the blocked list now come from `references/policy/outlets.csv`, and the list adds the official APIs of Bluesky, Reddit, YouTube and the Guardian. Reddit and Guardian items stay out of the models and what Claude reads.
- How to use, Terminal and Plan a study explain the new `basis` and `purpose` columns of `sources.csv`, the rerun of `init` that older run folders need, one approved row for each subdomain, `policy_proposals.csv` and the videos `transcribe` now leaves out.

## 2026-12-11

- The site uses titus-scraper v2.5.1, pinned by tag with checksums for SKILL.md and the script.
- The Sources tab drops Threads and Instagram, which the tool now blocks along with their APIs, and Medium. It adds Reddit's user agent key and the NYT approval, and lists the 36 sites and services the tool never contacts from its terms register. Each of the 165 world news outlets shows what the tool does with it, with a key and a count for each label. 20 reach the text Claude reads by default.
- The Overview, How to use and Terminal tabs explain what stays out of the reading packet, the "Held back" step where Claude asks before it writes, `policy-audit`, `purge --expired`, approvals that end after a year and the 7-day recheck that `export` needs.
- The Scraper Overview heading reads "Study a hashtag or a topic across social posts and the news", and its intro names ChatGPT next to Claude.
- Plan a study no longer offers Threads or Instagram. Its commands add `policy-audit` and a note on held items, and its checklist covers the Mastodon server rows, the NYT approval and the new Reddit key.

## 2026-12-06

- The Humanizer Overview and the Sankofa Snake page show Titus's new live demo videos, each with a transcript built from its captions file. The Scraper Overview has the new cut of its promo video and transcript. The old Humanizer and Sankofa Snake videos are gone.
- The Scraper has a Terminal tab: a step-by-step guide to a whole study on the command line, from cloning the repository to the shared report, with the live demo video.
- The Humanizer and Scraper Install pages no longer show a video. The Humanizer Install page explains how to score a file, compare a rewrite and run the other script commands from the terminal.
- The home page shows the three tools as equal cards with their GIFs, then the blog and links to Experience, About and Contact. The large Humanizer section is gone.
- The "Read the transcript" button under each video reads "Close the transcript" while the transcript is open.
- Each card on the Tools page shows its tool's GIF in place of a still image.
- The home page heading over the three tools reads "What I built".
- Plan a study has a worked study under the planner. Nine sessions take an idea about bike lanes in an imaginary city to a hypothesis, a query dictionary, sources and dates, ethics checks, cleaning, tone with Wilson intervals, three tested hypotheses, word counts and a written findings section. Each session has a demo that runs on the sample posts, a task for students and the answers. One button puts the study in the planner, so its commands appear in the Commands card.
- Pages that end in a gray section no longer run into the footer. The footer switches to the page colour there and has a line above it.
- Sankofa Snake has a Teaching tab. Six lessons show a teacher how to use the game's code to teach programming, with Python, R and TypeScript tabs in that order. Each lesson has questions on paper, the code to read, a test to run and the answers. Six labs run the lessons' ideas in the browser: a grid to steer the snake on, the remainder in each language, a map with a flood fill, numbers from a seed with a fairness check, the daily challenge for any date and the game loop at any frame rate.

## 2026-12-04

- titus-scraper has its own part of the site. The Tools page lists it, a Scraper menu item sits after Humanizer, and six tabs explain it: Overview, How to use, Plan a study, Try it, Sources and Install. The site pins v2.4.0 (SKILL.md and the script) with checksums.
- Try it runs the tool's query dictionary, VADER sentiment with Wilson intervals, word and hashtag counts, a word cloud, the word-flow network and the time charts on posts you paste or open from a CSV file. Plan a study builds every command for a study, the approvals and keys it needs, and a request to paste into Claude. Both run in the browser and send nothing.
- The Privacy and Terms pages have titus-scraper sections, and the footer, the site map and the link preview image cover the new pages.
- The Scraper Overview and Install pages show the titus-scraper tour video, with a Watch the tour button and a transcript built from its captions file.
- The Scraper Install page's Codex tab leads with the plugin commands from the re-released v2.4.0, then the `/plugins` menu route and the manual copy. The ChatGPT tab has the Plugins > Skills upload and the desktop app's marketplace install. The pinned checksums still match the new tag.
- The site uses titus-humanizer v1.5.0. The Overview lists the Paraphrase and Target length modes and file support, and the Rewrite page has a Paraphrase option.
- The Humanizer Install page matches the re-released v1.5.0. The Codex tab gives the plugin commands and the `/plugins` menu route before the manual copy, and the ChatGPT tab gives the Plugins > Skills upload and the desktop app's marketplace install.
- The Claude install step for both skills reads: Click the "Add" button, then "Upload plugin", then "Plugin file", and select the zip.
- The Humanizer Overview and the release post open with the default (a light edit, hidden-character cleanup and the AI-habit score before and after) and list all seven modes, with Review mode added.
- The titus-humanizer release post has the updated text for v1.5.0, a new highlights GIF under a new file name so caches load it, the dates I wrote and updated it, the Codex commands, and all 13 requests from the README.
- The Humanizer tour video is the new 4:13 cut with captions in the picture, a 720p copy for phones, a new poster and a transcript built from the captions file. The poster and both video files carry a short hash of their contents in the address, so a browser that saved an old copy fetches the new one.
- The Sankofa Snake video has a "Read the transcript" panel, built from its captions file.
- The footer has a Sankofa Snake column with About the game, Play game and How to play. The game moved out of Work and writing, so it isn't listed twice.
- Experience: the reconciliation tool cut processing to under 1 minute, I built the chatbot in Python with NLP, the hospital internship and both teaching assistant roles have new duties, and the DOE funding, the WASSCE award and the 2024 Graduate Showcase poster have their months.

## 2026-12-02

- The site uses titus-humanizer v1.4.0, with new checksums, and serves its word list (`common_words.txt`) for the Custom GPT setup. The Install page has the Custom GPT upload it as a third Knowledge file, with credit to wordfreq.
- The Checker and its highlights print "AI vocabulary" and "passive voice" with "(check in context)", as the script does. Passive voice no longer gets the hard-rule color, and the new "bare feeling line" pattern gets the story-pattern color.
- The Overview describes light edits by default, the six hard rules, the follow-up questions and the Feedback, Short and simple, word rarity and Rare-word boost modes. The site calls the score the AI-habit score.
- The Rewrite page offers a light edit, a full rewrite and Feedback, and tells the model to skip the follow-up questions, since it can't send answers back.
- The email and story examples follow the v1.4.0 README and come from the new script. The release post says the latest version is v1.4.0.

## 2026-12-01

- Experience lists the published HPC training pilot study (Journal of Computational Science Education, 17(2), 10-19, November 2026) with its DOI link. It was under "In preparation" before.

## 2026-11-30

- The titus-humanizer release post says v1.3.0.
- The site uses titus-humanizer v1.3.0. The release adds a Short and simple mode, with small words, short sentences and three bullets at most, plus rules for everyday words and no filler. The Any chatbot page and the Rewrite page send the new rules.
- The v1.3.0 script skips links and file paths in the score and writes the "Left as-is and not scored" line itself, so I removed the site's own copy of both from `public/js/titus_glue.py`. The Checker, the demo and the examples show the same scores and lines as before.

## 2026-11-20

- Sankofa Snake 0.10.0. Swimming along a current in the Ocean or the Weaving village makes the snake faster until it leaves the current. How to play says how to steer on a phone. The game has a new license that doesn't allow app store releases or 3D versions without permission. The full list is in the game's changelog.
- The About page describes the faster currents and the new license, and the Terms page names the game's license.
- The note at the bottom of each page now fits its part of the site. Only the Humanizer pages talk about the Checker. The Sankofa Snake pages say the game runs in your browser and keeps your progress on your device, the blog explains comments, the About page explains the contact form, and the Privacy and Terms pages have their own notes. The other pages say the site adds no analytics or tracking.
- The game pages load Sankofa Snake with its version in the address. A browser that kept an old copy of the game now fetches each new release instead of playing the old one.
- Sankofa Snake 0.9.1. Every trotro and taxi color now shows up. Each run picks the colors in a new order, so the Road shows all five taxi colors and all four trotro colors instead of the same few every time.
- Sankofa Snake 0.9.0. Each world has its own instrument. Trotros and taxis come in several colors, each with red corner lights. The Market's stalls and the Lab's benches come in different sizes, every canoe has its own color, and the teaching guides have two new lessons. The full list is in the game's changelog.
- The About page describes the instruments for each world.
- Sankofa Snake 0.8.1. The Sound switch under the board is gold while the sound is on, the same as the switches on How to play.
- Sankofa Snake 0.8.0. Phones and tablets get arrow buttons under the board. Every run puts the obstacles, currents and roads in new places, the Maze is a new maze each time, and on about half of the runs the roads cross. Choosing a level low on the Play game page no longer leaves the page scrolled down to the reviews. The full list is in the game's changelog.
- The About page mentions the new layouts and the arrow buttons.
- Sankofa Snake 0.7.0. It checks saved progress when it loads, has a Reset progress button on How to play, draws the board only while the snake moves, and shows phones swipe and tap instructions. A phone turned sideways keeps the buttons on the screen. The full list is in the game's changelog.
- The Privacy page says how to delete your game progress with Reset progress, and that the save holds a version number.

## 2026-11-19

- Dependabot now sends one grouped pull request a week for the site's packages and one for GitHub Actions. They go to dev, like every other change, and a new version waits 14 days before Dependabot offers it.
- Every comment, review and reply from a reader has a Report link. A report flags it on the moderation page under Reported, with the reasons and how many times each came in. Keep it clears the reports, and I get an email about the first report on each comment. Reports don't hide anything by themselves.
- The Terms page has rules for comments and reviews: what isn't allowed, when I remove posts and who owns the text. The comment and review forms say that posting means agreeing to them and being 13 or older.
- The Privacy page lists everything Sankofa Snake saves in the browser, and explains reports. The Children section now says the game is for all ages and collects nothing, and that comments and reviews are for people 13 and older.
- The game's reviews are called community reviews, with a line saying they come from players on this website.
- The three Sankofa Snake pages have their own link preview image, with the bird logo and the Ocean level, and alt text to match.

## 2026-11-13

- The overview's score note now says "The cleanup removes invisible characters, but it does not remove file metadata." The overview and the Checker say "This skill does not target AI watermarks".
- On the moderation page, Forget the token is now a pill button like Show comments, and it turns blue on hover.
- The moderation page has a New comment box. I pick a post, write a comment, and it shows on the post at once with my name and the Author label.
- The Turnstile spam check is on for blog comments. Comments and replies that pass it show at once. A comment posted before the list finishes loading now stays in the list.
- With the Turnstile spam check on, comments and replies show on the post as soon as they pass it, and the new comment appears in the list right away. I can still delete any of them from the moderation page, and I still get an email for each one. Without the check, they wait for my approval as before.
- Comments and replies can be up to 3,000 characters, up from 2,000. The limit is the same for readers and for my replies from the moderation page.
- Readers can reply to any blog comment, and replies wait for my approval like comments do. I reply from the moderation page, where my replies show at once with an "Author" label. The Worker adds the new database columns by itself.
- I get an email about each new comment, with the comment, a link to the post and a link to the moderation page. The Worker sends it through Cloudflare's Email Service to the address in the `NOTIFY_TO` secret, which lives only in Cloudflare. The Privacy page says so.
- Readers can comment under blog posts. They type a name and a comment, with no account and no email. A small Cloudflare Worker (`worker/index.js`) stores comments in a Cloudflare D1 database, and each one stays hidden until I approve it on the new moderation page at `/admin/comments/`. The Privacy page has a new Comments section. The README explains the one-time setup on Cloudflare.

- The site uses titus-humanizer v1.2.0. Its script now writes the "Left as-is" line itself, so I removed the site's own copy from `public/js/titus_glue.py`. The reports read the same as before. The Checker and the score also count words with a curly apostrophe, such as "don’t", as one word.
- The Checker's Patterns found card names everything it left as-is and didn't score, such as "Left as-is and not scored: 1 quotation, 1 code snippet and 1 link". The score also skips links and file paths now, so a word inside a URL or a path doesn't count. Both match the next titus-humanizer release. Until the site pins it, `public/js/titus_glue.py` adds them to the v1.2.0 script.
- On desktop, the Humanizer tabs start directly under Humanizer in the top bar, so Overview sits below it. When the window is too narrow for that, the tabs stay at the right.
- Every button is an outlined pill with a thin blue ring and blue text, and it fills blue when you hover over or focus it. None starts filled. That covers the Home, About, Experience and Tools pages, the Checker (Check text, Try a sample, Clear, Copy cleaned text, Rewrite with your key, Use any chatbot), Rewrite (Show key, Rewrite), Any chatbot (Copy prompt, Open the Checker), Install (Download, release notes, Copy), the overview (Check your text, Watch the tour, Install) and "Read the transcript". On Any chatbot, Copy full rulebook is a text link like the Download link next to it.
- The home page buttons are About, Experience, Contact me and See my work, which opens the Tools page. "What you'll find here" and "From the blog", with its All posts button, are back from the earlier layout, using the current card colors. My photo on Home and About has its blue ring again.
- Links to other sites, such as LinkedIn, GitHub, ORCID and Google Scholar, open in a new tab and tell screen readers so. The profile links on Experience are blue.
- The GitHub profile links in the footer, on About and on Experience open my list of repositories (`github.com/Dr-Titus100?tab=repositories`).
- The tour video is the new version with captions in the picture. The separate captions track is gone so lines don't show twice. The transcript still comes from the WebVTT file.
- The top navigation, the product bar and the footer now call the titus-humanizer section Humanizer. The product bar's "Try it free" button is gone.
- The chosen button in the Experience filter and the Any chatbot assistant tabs stands out in dark mode. The Experience filter works like the Checker's tabs, with arrow keys, and starts on All. Any chatbot starts on Gemini.
- On Experience, "Show earlier roles" folds the roles away again with "Show fewer roles", and the talks list switches between "See all 17" and "Show less".
- In the Checker, after you click a highlight, the arrow keys move to the next or previous one. Tab and Shift+Tab still work. The note under the text explains both. The "first check downloads Python" line is gone from the status area.
- The overview and Install pages have five more before-and-after examples, with code, a file path, a link, emoji and a quotation. Each report has a "Left as-is" line, added by the site's glue, that counts what came through unchanged. Rewrite reports get the same line. The Rewrite card on the overview says code snippets, file paths, links, emojis and quoted text are left as-is.
- The score note now says a lower score means plainer, better writing, and explains that titus-humanizer doesn't target AI watermarks but helps to reduce them. The Terms page matches. The overview now says "The 12 setup steps" and "You don't need Claude or ChatGPT to use it", and Experience says "Turned my AI-trainer experience". On Rewrite, the provider button says ChatGPT and the key card says OpenAI ChatGPT.

- The site lives at https://titusnyarkonde.com, served by Cloudflare, with www.titusnyarkonde.com as a second address. The old github.io address forwards to it.
- The site is ready to move to its own domain on Cloudflare. `wrangler.jsonc` sets up hosting and preview links for pull requests. A Cloudflare build writes real security headers, names Cloudflare on the Privacy page and offers Remember my key. A repository variable, `NEW_SITE_URL`, switches GitHub Pages to forwarding pages that send every old address to the same page on the new domain. Nothing changes until the domain is set up.
- The Privacy page explains why Remember my key is off on github.io more precisely. Only the sites I publish under `dr-titus100.github.io` share storage with this one. Sites under other github.io names don't.
- The Checker runs on Pyodide 314.0.7 with Python 3.14, up from Pyodide 0.29.5 with Python 3.13. Pyodide now runs only in module workers, so the Checker's worker loads as a module and imports `pyodide.mjs`. If the worker can't load at all, the status line says Python couldn't load instead of waiting forever. The first download is about 14 MB, up from about 12 MB, and the scores are the same as before.
- The tour video has English captions, and a "Read the transcript" panel under it shows the narration by scene.
- New layout across the site, built from the approved mockups. Inter in one type scale (80 px page names, 56 px section titles, 40 px tile titles, 17 px body, smaller on phones), an 8 px spacing grid, and sections that alternate white and light gray. Dark mode uses a black page, #1d1d1f sections and #2c2c2e cards with thin borders.
- The top navigation is 44 px tall with a TN monogram, and the current page shows in full-strength text. On phones it hides while you scroll down a titus-humanizer page and comes back when you scroll up.
- The titus-humanizer bar is 52 px tall with a "Try it free" button that opens the Checker. On phones its pages fold into a menu behind a chevron.
- Each section has one filled button. Other actions are text links that end in ›.
- The footer is a site map with four columns (titus-humanizer, Work and writing, About Titus, Elsewhere) that fold into headings on phones, and a bottom row with the copyright, Privacy, Terms and a new Site map page.
- Nothing starts hidden or animates forever. Sections slide a few pixels into place as you scroll and stay visible if scripts don't run. The gradient headline text and the scaling video are gone.
- The home page puts my photo beside my name, adds three facts (Ph.D., citations, titus-humanizer version) and shows a large picture of the Checker scoring a sample email.
- The Experience page shows the five most recent roles with one line each and a "Show details" control. Older roles and the full list of talks open on request.
- The tour video shows a sharp poster frame and a large play button, loads nothing until you press play, and lists its length and captions under it.
- The titus-humanizer overview uses line icons for the four ways to use it. Install labels each copy block (Repository link, Plugin commands, Manual install, Terminal).
- The Checker, Rewrite, Any chatbot and Install pages lost their inline styles and use shared classes instead.
- Links on the light blue notices and the green "Rewrite" label in the overview demo are a shade darker, so they pass WCAG AA contrast.

## 2026-11-12

- Wording that claimed more than the site can show is fixed. The score note on the Checker and the overview now says the score counts the AI-writing patterns titus-humanizer targets and doesn't measure quality. "Four ways to use it" drops "with no sign-up", since Rewrite needs a provider account. The Tools card on the home page says most tools have a free way to try them in your browser. "How it works" says three steps instead of three levels. The Experience stat says the churn model I built at KCB Bank Rwanda instead of a model the bank adopted.
- Blog posts show "By Titus Nyarko Nde", the date and the reading time under the title, and end with links to the older and newer posts and back to the blog. The Blog label and the date are on separate lines.
- On the Install page, the "Your assistant can install it" card comes right after the top of the page, then the steps for each assistant, then the video.
- The top navigation says titus-humanizer instead of Humanizer, matching the page names. The titus-humanizer pages' browser tab titles start with titus-humanizer, such as "titus-humanizer Checker". The Tools page puts "Skill" and the version on separate lines.
- Smoke tests: `npm test` runs Playwright against the built site on a desktop and a 375 px phone. It checks that every page loads with one `h1` and no console errors, has no sideways scrolling and no overlapping controls, that the Checker scores the sample text, and that the Rewrite provider picker remembers its choice. A new Tests workflow runs them on every push and pull request, along with the wording check and `gen-examples.mjs --check`.
- Code cleanup: the slide-up animation is defined once in `global.css`. The Experience filter and the Rewrite provider picker use a shared `initChoice` helper. The Experience role tags and the link color on dark sections use color tokens. The Checker's and Experience page's stats blocks have their own class names.
- Shared links show a picture. Each page has `og:image`, `og:url`, `og:site_name` and a large Twitter card. The home page uses a card with my photo and name, About uses a larger photo, the titus-humanizer pages use the Checker scoring the sample text, and each blog post gets a title card. `npm run share-images` remakes them.
- The site has `robots.txt` with a Sitemap line, `favicon.ico`, a 180 px Apple touch icon and a web manifest with 192 px and 512 px icons. `npm run icons` remakes the icons from `favicon.svg`.
- Search engines get structured data: `Person` on About, with LinkedIn, Google Scholar, ORCID and GitHub as `sameAs`, `SoftwareApplication` on the titus-humanizer overview, and `BlogPosting` on each post.
- The blog has an RSS feed at `/rss.xml`, linked from every page's head.
- Phones and small windows get a 720p copy of the tour video, about 3.7 MB instead of 8 MB. Wider screens still get the 1080p file.
- The site uses Inter on every system, served from the site itself with `font-display: swap`, so text shows right away in a fallback font and switches when Inter arrives. The main file is preloaded. Before, each system used its own font.
- The blurred, drifting color glow behind every page's headline is gone, and the spinning ring on the empty-state pages no longer spins. On phones, the titus-humanizer bar has a solid background, so only the top bar is blurred.
- A "Skip to content" link appears at the top of every page on the first press of Tab, and moves focus to the page's main content.
- The tabs on the Checker, Any chatbot and Install pages work like standard tabs. Only the selected tab is in the Tab order, the arrow keys move between tabs, and Home and End jump to the first and last. One shared script, `src/scripts/tabs.ts`, runs all three.
- After a check, screen readers hear a one-line summary, such as "Score 0.80, high. 11 pattern types found. 2 hidden characters removed." The Check text button is described by the status line next to it, so a screen reader also hears whether Python is ready.
- The footer column headings are `h2` elements inside a navigation landmark named "Site map", instead of `h4` elements with no heading above them.
- The tour video can show captions and a transcript. Adding `public/media/titus-humanizer-promo.en.vtt` turns on the captions track and a "Read the transcript" panel built from the same file.
- Color contrast passes WCAG AA in light and dark mode on every page: the Fiction tag, filled blue buttons in dark mode, links on dark tiles, hidden-character badges and the current page in the titus-humanizer bar. Links inside sentences are underlined, so they don't rely on color alone.
- The Install page's Claude steps match Claude's current menus: Customize, Skills, the + button, Create skill, Upload a skill. The Claude Code steps create `~/.claude/skills` before copying into it.
- The Checker downloads Python only when you click into the text box, type, or press a button, instead of as soon as the page opens. A progress bar shows the download in megabytes.
- Checker highlights can be reached with the keyboard. Tab moves between them and shows each pattern's name, Enter or Space keeps the label open and Escape closes it. Screen readers hear the name as the highlight's description.
- The overview demo and the before-and-after reports come from the pinned scoring script's own output, built by `scripts/gen-examples.mjs`, instead of labels typed by hand. A line under the demo explains why plain text rarely scores 0.
- The phone menu is a full-screen panel. Closed, its links can't be reached with Tab. Open, the page behind it doesn't scroll or take focus, focus moves to the first link, and Escape, a link or a wider window closes it and returns focus to the menu button.
- The Python glue the Checker runs moved from `titus-worker.js` into `public/js/titus_glue.py`, so the example generator can run the same code.
- New Privacy and Terms pages, linked from the footer, the contact form, the Checker and the Rewrite page.
- Rewrite keeps API keys in the page's memory by default, so a reload clears them. Remember my key saves a key for 30 days, and it's hidden while the site runs on github.io, where other project sites share the same origin. Keys that earlier versions saved are removed. A Forget my key button clears every saved key, and a Show key button reveals the masked field.
- Rewrite says exactly what goes to which provider, links each provider's data policy, notes that Google may use free-tier text, and warns that requests can be billed. The page hides its key field when another site shows it in a frame.
- Rewrite requests time out after two minutes and can be stopped. Errors now say what went wrong (a rejected key, a retired model, a rate limit, a provider outage or no connection) and never show the key.
- The suggested models moved to `src/data/providers.ts`, with the date they were last checked. OpenAI's gpt-5 and gpt-5-mini, which shut down on December 11, 2026, are replaced by gpt-5.6-sol and gpt-5.6-terra, and Gemini now suggests gemini-3.8-flash and gemini-3.5-flash-lite.
- Every page has a Content Security Policy, added at build time by `scripts/add-csp.mjs`. Inline scripts are allowed by hash, and outside hosts only on the pages that use them. Pages also send a strict-origin-when-cross-origin referrer policy.
- The footer's privacy line now matches what each part of the site does. The Checker note says your text stays in your browser and the site doesn't store or send it.
- The contact form says that Web3Forms delivers the message, adds Web3Forms' free hCaptcha check, gives up after 20 seconds and keeps your message when sending fails. The email address is built in the browser behind a Show my email address button, so bots can't read it from the page source.
- Links no longer open in new tabs site-wide. The provider key links on Rewrite still do, and they now show an icon and tell screen readers.
- The copy buttons on Any chatbot load the rulebook when the page opens, so copying works in Safari, and they show an error instead of copying a missing file.
- Skill files are pinned. `skills.config.json` names one release tag for each skill and a SHA-256 checksum for each file, and the build stops if a checksum doesn't match. The build no longer looks up the latest release, and it never runs the downloaded files. A separate read-only CI job runs the scoring script as a check.
- New releases now arrive as pull requests. The Propose skill updates workflow opens one when titus-humanizer publishes a release, and nothing deploys until it's merged. The nightly build and the rebuild on each release are gone.
- The build workflow is read-only by default. Only the deploy job, on `main`, gets the Pages permissions. Every action is pinned to a full commit SHA, and Dependabot proposes updates for actions and npm packages.

## 2026-11-10 (evening)

- On the Checker, hovering over a highlight shows the same label as a click, and both outline the exact text the pattern matched, across every line it covers.
- In the Checker's Patterns found card, the quoted-text and hidden-character lines are bold. The quoted-text line always shows, and says "Quoted text: none." when there are no quotations. The Try a sample text now includes a quotation, so the sample shows how quotes are left out.
- The privacy note under the Checker's text box no longer mentions the Python download. It now says your text stays on your device and that the website keeps no copies.
- On the Checker, clicking or tapping a highlight shows the pattern's name in a small label. Before, only hovering did. The same works for the hidden-character badges.
- On the Checker, Highlighted patterns is selected when the results appear and after each new check. The color key now shows only with Highlighted patterns.
- The Short version card on Any chatbot gives its word count as well as its character count.
- The Cleaned text tab and the Copy cleaned text button are back on the Checker and work as before. They show and copy the text with hidden characters removed. The Checker's wording says it removes hidden characters again, on the Checker and on the Overview card.
- The Checker leaves quoted text out, the same way the titus-humanizer script does. Patterns inside a quotation are no longer highlighted, quotations get a dashed underline, and the Patterns found list says how many quotations it left as written.
- The Checker no longer has the Cleaned text tab or the Copy cleaned text button, since it scores text and doesn't change it. Its hidden-character line now says "found" instead of "removed".
- "Rewrite with your key" on the Checker uses the outline style, like "Use any chatbot".
- On Any chatbot, the Full rulebook and Short version cards say that both keep quotations as written. Their word and character counts now come from the release files.
- On the Overview, the Rewrite card says quotations stay as they were, and the Check any text card says the Checker finds hidden characters and leaves quoted text out of the score.

## 2026-11-10 (later)

- In "The exercise book", the defense room is full of friends and classmates, with more friends, classmates and family watching online, and the talk runs about forty-five minutes.
- In "The exercise book", the Panthers soccer team is no longer called "not good". The story now says the team reached the second-division final and finished second.
- "The exercise book" now names Titus's mother, Akosua Yentumi. The note at the top says she is real and the events are made up. The README headings and wording also got a titus-humanizer pass.
- The blog has its first post, "The exercise book", a short story told in first person about a fish seller's sales book and a dissertation defense. It's fiction, and it says so at the top.
- Blog posts can set `fiction: true`. Those posts show a "Fiction" label on the blog list, on the home page and on the post itself.
- The README explains the fiction label and asks visitors to type their correct email in the contact form. This file is new too.

## 2026-11-10

- The home page is now a general overview of the site. It has a short intro, cards for Tools, Blog and Experience, the latest posts and a short About me section.
- All the titus-humanizer content moved to Humanizer > Overview, with no repeats. It covers the demo, the four ways to use it, the video, how it works, the rules and the before-and-after examples.
- "Checker" in the top menu is now "Humanizer". Its tabs are Overview, Checker, Rewrite, Any chatbot and Install. Overview opens first.
- Watch video, Try it free and Install buttons sit under the Overview intro. Watch video jumps to the video and highlights the button you clicked.
- Most buttons now use the outline style. On the Checker, Check text, Try a sample and Clear are all outlined, and the one you click fills in. The view tabs start unselected.
- The score note says a lower score means plainer, better writing.
- The Experience page has the older roles, awards, workshops, leadership roles and skills from the third resume.
- The About page shows Titus's photo, and its chapters run newest first.
- The source line reads "MIT licensed".
- The README matches the current site.

## 2026-11-09

- The About and Experience pages are filled in from Titus's resumes, with his AI skills work.
- The About page has a contact form. Messages go to a private inbox, and the page shows only the public address.
- The current page is highlighted in both menu rows. Links to other sites open in a new tab.

## 2026-11-08

- First version of the site. It has the titus-humanizer Checker, Rewrite, Any chatbot and Install pages, and placeholder About, Experience and Blog pages.
- The site pulls titus-humanizer's files from its latest release on each build, and rebuilds when a new release comes out.
- The Install page lets your assistant install the skill for you, and it has the promo video.
