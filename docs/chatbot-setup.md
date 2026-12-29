# Setting up the chatbot's answers

The chatbot's API is `/api/chat` (`worker/chat/`). It answers visitors' questions with Claude, from a fact sheet
the build writes from the site's own pages (`scripts/build-chat-facts.mjs`, which writes `dist/_chat/facts.txt`).
When Claude can't answer, the fixed answers in `worker/chat/backup.js` reply instead, with no AI.

Until you add the API key below, every question gets a fixed answer. Nothing else needs setting up: the tables
are made in the same D1 database as the comments and bookings.

## 1. Create an Anthropic API key

1. Sign in to the Claude Console at https://platform.claude.com with the account that will pay for the answers.
2. Open **Billing** and add credit. $10 covers a month at the site's limit. Leave automatic top-up off if you
   want no charges you haven't approved.
3. Open **Limits** and set a monthly spending limit, such as $10. The site stops calling Claude at $10 a month on
   its own, and this limit is a second safeguard in case anything goes wrong.
4. Open **API keys**, click **Create key**, name it `titusnyarkonde.com chatbot` and copy the key. It starts with
   `sk-ant-`. You can see it only once.

## 2. Add it to Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages**, then **titus-web**, then **Settings**.
2. Under **Variables and Secrets**, click **Add**, choose **Secret**, name it `ANTHROPIC_API_KEY` and paste the key.
3. Click **Deploy**. Claude answers from then on.

Optional settings, added the same way:

| Name | Kind | What it does |
| --- | --- | --- |
| `CHAT_MONTHLY_USD` | Text | The monthly spending limit for Claude in US dollars. The default is 10. |
| `CHAT_SALT` | Secret | Any long random text. It's mixed into the hourly hash that counts each visitor's questions. |

## How it works

- Each visitor can ask 25 questions an hour, and 10 a minute at most. The count is kept under a hash of the hour
  and the visitor's IP address, so no IP address is stored, and the counts from one hour can't be linked to the
  next. Earlier hours are removed.
- The site adds up what each answer cost from the token counts Claude reports (Claude Haiku 5.5: $0.10 per
  million input tokens, $0.50 per million output tokens, and a tenth of the input price for the cached fact
  sheet). Once a calendar month (UTC) reaches the limit, the fixed answers take over until the 1st of the next month.
- Questions about salary, visas and immigration, LGBTQI+ topics, politics or any government get a fixed reply,
  and Claude isn't asked.
- Every question and answer is saved in the `chat_log` table with its intent label, page, language, time, where
  the answer came from (`claude`, `backup` or `rules`), the token counts and the cost. Email addresses and phone
  numbers are blanked first, and Claude never sees them either. Nothing in the log is deleted automatically.
- When the chatbot can't answer, the chat window can send Titus a message (`/api/chat/message`). It reaches the
  `NOTIFY_TO` address by Cloudflare Email Service, with the question that led to it.

To see the log, open the D1 database in the Cloudflare dashboard (**Storage & Databases**, then **D1**, then
**titus-web-comments**) and run `SELECT * FROM chat_log ORDER BY id DESC LIMIT 50`. A review page and a CSV
export come in a later change.
