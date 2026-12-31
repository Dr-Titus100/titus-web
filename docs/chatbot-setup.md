# Setting up the chatbot's answers

The chatbot's API is `/api/chat` (`worker/chat/`). It answers visitors' questions with Claude, from a fact sheet
the build writes from the site's own pages (`scripts/build-chat-facts.mjs`, which writes `dist/_chat/facts.txt`).
When Claude can't answer, the fixed answers in `worker/chat/backup.js` reply instead, with no AI.

Until you add the API key below, every question gets a fixed answer. Nothing else needs setting up: the tables
are made in the same D1 database as the comments and bookings.

## 1. Create an Anthropic API key

The Claude Console is separate from a Claude Pro or Max plan, and a subscription doesn't pay for API use. You can
sign in with the same email as your Claude account or a different one.

### Pay for the answers

The API runs on prepaid credits. There is no monthly bill: you pay when you buy credits, and each answer
takes a small amount from the balance (about $0.001 an answer). Credits expire one year after you buy them,
and Anthropic doesn't refund them.

1. Sign in to the Claude Console at https://platform.claude.com.
2. Open **Billing** and click **Buy credits**. $5 is the minimum and $10 covers a full month at the site's limit.
   The charge happens once, when you click **Buy credits**, and the credits are ready straight away.
3. Choose how top-ups work:
   - **Auto-reload on.** Anthropic charges your payment method again, with no further approval, each time the
     balance falls to the amount in **When balance reaches**, and tops it back up to **Top up to**. Small
     numbers keep each charge small. For example, $2 and $7 mean a charge of about $5 only after the chatbot has
     used that much. A quiet month has no charge at all.
   - **Auto-reload off.** Nothing is charged until you buy more credits yourself. When the balance runs out, the
     fixed answers take over until you top up.
4. Open **Limits** and set a monthly spending limit, such as $10. The site already stops calling Claude at $10 a
   month on its own, and this limit is a second safeguard.

### Get the key

1. Click **Get API key** at the top right of the Console home page.
2. The **Connect to the Claude API** box asks "Where does your code run?". Choose **Somewhere else** (Use an API
   key). The other three choices don't make a key, and the Worker needs one.
3. Name the key `titus-web chatbot` and create it.
4. Copy the key straight away. It starts with `sk-ant-`, and the Console shows it only once. If you lose it,
   create a new one and delete the old one.

## 2. Add it to Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages**, then **titus-web**, then **Settings**.
2. Under **Variables and Secrets**, click **Add**, choose **Secret**, name it `ANTHROPIC_API_KEY` and paste the key, without quotes or spaces.
3. Click **Deploy**. Claude answers from then on.

Optional settings, added the same way:

| Name | Kind | What it does |
| --- | --- | --- |
| `CHAT_SALT` | Secret | Any long random text. It's mixed into the hourly hash that counts each visitor's questions. Make one with `openssl rand -hex 32` in Terminal. |

The monthly spending limit, `CLAUDE_MONTHLY_USD`, is set to 10 in `wrangler.jsonc`, so every deploy keeps it. The chatbot, the translations and Humanize on the Checker page share it, so together they spend at most $10 a month. Don't add it in the dashboard. Cloudflare removes plain text variables added there at the next deploy. To change the limit, change the number in `wrangler.jsonc`.

## 3. Review the saved questions

Open `https://titusnyarkonde.com/admin/chats/` and enter the `COMMENTS_ADMIN_TOKEN` secret, the same token as the comment moderation page. The page lists every question and answer, newest first, with this month's Claude spending at the top.

- **Show** picks a group, such as the questions the chatbot couldn't answer or the answers visitors marked not helpful. **Intent**, **Language** and **Words** narrow the list further. Click **Apply**.
- **Download CSV** saves every row that matches the filters as a spreadsheet file.
- To delete rows, tick them (or tick **Select all shown**), click **Delete selected**, then click again to confirm. To delete one visitor's records when they ask, search for words from their questions first.

## 4. Improve the answers

Every few weeks, look at the questions under **Couldn't answer** and **Marked not helpful**.

1. When a fact is missing, add it to the page it belongs on. The build writes the chatbot's fact sheet from the site's pages, so the chatbot learns it at the next deploy.
2. Add the question to `tests/chat/questions.json`, with the intent it should get and a few words the answer must contain.
3. Run the test questions. `node scripts/chat-test.mjs` checks the topic rules for free, and CI runs it on every pull request. To ask Claude every question, add `ANTHROPIC_API_KEY` as a repository secret on GitHub (**Settings**, then **Secrets and variables**, then **Actions**) and start the **Chatbot answers** workflow from the **Actions** tab. Each run costs about two cents.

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
