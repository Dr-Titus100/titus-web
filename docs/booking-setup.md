# Setting up the Book me page's calendar connection

The booking Worker reads busy times from your Google calendars and, once the booking form arrives, adds approved meetings to your calendar. It needs a Google Cloud project that you own and one sign-in from you. This takes about 20 minutes, and you only do it once.

Use the Google account for your public Gmail address in every step.

## 1. Create the Google Cloud project

1. Open [console.cloud.google.com](https://console.cloud.google.com) and sign in.
2. Open the project menu at the top, choose **New project**, name it `titus-web booking` and click **Create**. Make sure the new project is selected in the menu afterwards.
3. Open [the Google Calendar API page](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com) and click **Enable**.
4. Open [the Gmail API page](https://console.cloud.google.com/apis/library/gmail.googleapis.com) and click **Enable**. The site uses it only to send decline emails.

## 2. Set up the sign-in screen

In step 4 you sign in to Google once, and Google asks whether this booking app may use your calendar and send email. This section sets up that question: the app's name, who may sign in, and which permissions it asks for. Google calls it the "OAuth consent screen" and keeps it under **Google Auth Platform**. Nobody else ever sees it, because you are the only person who signs in.

Before you start, check that the project menu at the top of the page still shows `titus-web booking`. Each part below opens in the left-hand menu of Google Auth Platform.

### 2a. Start the setup

1. Open [Google Auth Platform](https://console.cloud.google.com/auth/overview). If the link doesn't work, type `OAuth consent screen` in the search bar at the top and pick it.
2. Click **Get started**. A form with four short parts opens.
3. **App information.** App name: `titusnyarkonde.com bookings`. User support email: pick your Gmail address from the list. Click **Next**.
4. **Audience.** Pick **External**. (**Internal** is only for Google Workspace organizations, and a personal Gmail account isn't one.) Click **Next**.
5. **Contact information.** Type your Gmail address. Google writes to it about this app. Click **Next**.
6. **Finish.** Tick the box that agrees to the Google API Services User Data Policy, click **Continue**, then **Create**.

You land on an overview page. The left-hand menu now shows **Branding**, **Audience**, **Clients** and **Data access**.

### 2b. Choose the permissions

1. Click **Data access** in the left-hand menu.
2. Click **Add or remove scopes**. A panel slides in from the right with a long table of permissions.
3. Type `calendar.freebusy` in the **Filter** box above the table and tick the row whose scope ends in `/auth/calendar.freebusy`.
4. Clear the filter, type `calendar.events` and tick the row that ends in `/auth/calendar.events`. Leave the similar `calendar.events.readonly` and `calendar.events.owned` rows unticked.
5. Clear the filter, type `gmail.send` and tick the row that ends in `/auth/gmail.send`. This lets the site send decline emails from your Gmail. It can't read your mail.
6. If a row doesn't appear, the matching API from step 1 isn't turned on yet. Instead, scroll to **Manually add scopes** at the bottom of the panel, paste these three lines and click **Add to table**:

   ```
   https://www.googleapis.com/auth/calendar.freebusy
   https://www.googleapis.com/auth/calendar.events
   https://www.googleapis.com/auth/gmail.send
   ```

7. Click **Update** at the bottom of the panel. The panel closes, and the three permissions show on the page, some of them under "Your sensitive scopes".
8. Click **Save** at the bottom of the page.

### 2c. Fill in the Branding page

Google keeps the **Publish app** button grey until the Branding page has these details.

1. Click **Branding** in the left-hand menu.
2. App name and User support email are already filled in from 2a.
3. Leave **App logo** empty. A logo makes Google review the app before it can go live.
4. Under **App domain**, fill in:
   - App home page: `https://titusnyarkonde.com`
   - App privacy policy link: `https://titusnyarkonde.com/privacy/`
   - App terms of service link: `https://titusnyarkonde.com/terms/`
5. Under **Authorized domains**, click **Add domain** and type `titusnyarkonde.com`.
6. Under **Developer contact information**, make sure your Gmail address is there.
7. Click **Save** at the bottom of the page.

### 2d. Publish the app

1. Click **Audience** in the left-hand menu. The publishing status reads **Testing**.
2. Click **Publish app**, then **Confirm**. The dialog may say the app needs verification. You can skip that, because verification is only for apps that other people sign in to.
3. The status should now read **In production**.

This step matters. While the app is in testing, Google cancels your sign-in after 7 days and booking would pause every week. You don't need to add any test users.

Because Google hasn't reviewed the app, the sign-in in step 4 shows a warning that "Google hasn't verified this app". That is expected for an app only you use. Step 4 says how to get past it.

## 3. Create the client

1. Under **Clients**, click **Create client**.
2. Application type: **Desktop app**. Name: `booking sign-in`. Click **Create**.
3. Copy the **Client ID** and the **Client secret** into a private note. You need them twice below.

## 4. Sign in once

You don't need a copy of the titus-web code for this. The sign-in script is one file, and it needs only Node.js. If `node --version` in Terminal says the command isn't found, install Node.js from https://nodejs.org first.

1. On your Mac, open Terminal and download the script into your Downloads folder:

   ```
   cd ~/Downloads
   curl -fsSLO https://raw.githubusercontent.com/Dr-Titus100/titus-web/main/scripts/google-calendar-auth.mjs
   ```

2. Run it with the client ID and secret from step 3:

   ```
   GOOGLE_CLIENT_ID='paste the client id' GOOGLE_CLIENT_SECRET='paste the client secret' node google-calendar-auth.mjs
   ```

3. The script prints a link. Open it and pick your Gmail account.
4. Google warns that it hasn't verified the app. It's your own app, so click **Advanced**, then **Go to titusnyarkonde.com bookings**.
5. Allow all three permissions: seeing when you're busy, managing the events the site creates, and sending email as you. If Google shows tick boxes, tick each one.
6. The browser says "Done" and the Terminal prints a long refresh token. Copy it.
7. You can delete `google-calendar-auth.mjs` from Downloads afterward.

## 5. Share the Boise State calendar

The site reads your busy times through the Gmail account you signed in with in step 4. For your Boise State meetings to block time too, your Boise State calendar has to let that Gmail account see when you're busy. If your Boise State account opens in Google Calendar, you share it there. The site only sees busy blocks, never the names or details of your meetings.

1. Open https://calendar.google.com and sign in with your **Boise State** account, not your Gmail. If you're already signed in to Gmail, click your picture at the top right and switch accounts.
2. In the left-hand list, under **My calendars**, hover over your own calendar (it has your name), click the three dots next to it, then **Settings and sharing**.
3. Scroll to **Share with specific people or groups** and click **Add people and groups**.
4. Type your Gmail address, the one from step 4. Under **Permissions**, choose **See only free/busy (hide details)**, then click **Send**.
5. Scroll down to **Integrate calendar**. The **Calendar ID** at the top of that section is the calendar's ID. For your main Boise State calendar it is simply your Boise State email address. Keep it for step 6.

The sharing takes effect within a few minutes, and new Boise State meetings block time on the site straight away.

**If Google won't let you share outside Boise State.** Some universities turn off sharing with outside accounts. Google then shows a message when you click **Send**, or the Gmail option is missing. In that case skip this step and use just `primary` in step 6, and the site checks your Gmail calendar only. You approve every booking, so you can decline one that clashes with a Boise State meeting.

**If your calendar is in Outlook instead.** This applies only if you have a Boise State Outlook mailbox. If Outlook on the web says you have no mailbox, use the Google steps above.

1. In Outlook on the web, open **Settings**, then **Calendar**, then **Shared calendars**.
2. Under **Publish a calendar**, pick your calendar, choose **Can view when I'm busy**, and click **Publish**.
3. Copy the **ICS** link. Leave the HTML link alone.
4. In Google Calendar, signed in with your Gmail, click **+** next to **Other calendars**, then **From URL**. Paste the link and click **Add calendar**.
5. Open the new calendar's **Settings**, scroll to **Integrate calendar** and copy the **Calendar ID**. It ends in `@import.calendar.google.com`.

Google refreshes a calendar added from a URL only every few hours, so with the Outlook route a meeting added this morning may not block time on the site until later in the day.

## 6. Save the secrets in Cloudflare

In the Cloudflare dashboard, open **Workers & Pages**, then **titus-web**, then **Settings**, then **Variables and Secrets**. Add each of these as type **Secret**:

| Name | Value |
| --- | --- |
| `GOOGLE_CLIENT_ID` | the client id from step 3 |
| `GOOGLE_CLIENT_SECRET` | the client secret from step 3 |
| `GOOGLE_REFRESH_TOKEN` | the refresh token from step 4 |
| `GOOGLE_CALENDAR_IDS` | `primary,` followed by the Calendar ID from step 5, with no spaces, for example `primary,you@school.edu`. Just `primary` if you skipped step 5 |

Two more secrets turn on the Zoom and Teams choices on the Book page. Without them, visitors can pick only Google Meet. Add them the same way, as **Secret**:

| Name | Value |
| --- | --- |
| `ZOOM_LINK` | your personal Zoom meeting link |
| `TEAMS_LINK` | your Teams meeting link |

These links go into the invitations only. Keep them out of the repository, because anything in it is public.

Click **Deploy** when the dashboard asks.

## 7. Check it

Open `https://titusnyarkonde.com/api/booking/slots?length=30`. You should see a list of dates with times in it. Times you are busy in either calendar are missing.

- `{"error":"paused"}` means a secret is missing or misspelled, or the sign-in didn't work. Check the names in step 6, or run step 4 again.
- An error page that mentions a calendar means Google can't read one of the calendars in `GOOGLE_CALENDAR_IDS`. Check the Calendar ID from step 5, and that the Boise State calendar is still shared with your Gmail. If you can't fix it, set `GOOGLE_CALENDAR_IDS` to just `primary`.

## How a booking works

1. A visitor picks a time and sends the form. You get an email with the request and a link.
2. The link opens a page with **Approve** and **Decline**. Open it on any device. The link works only for that booking.
3. When you approve, the Worker adds the meeting to your Google Calendar with the visitor as a guest, and Google emails you both the invitation. A Google Meet booking gets a new Meet link. A Zoom or Teams booking gets your link from the secrets above.
4. To decline, write a reason in the box and click **Decline and email the reason**. The time opens up again, and the visitor gets your reason by email from your Gmail, in the language they booked in. If you signed in before the Gmail permission was added, run step 4 again and replace `GOOGLE_REFRESH_TOKEN`. Until then, the page shows your reason so you can email it yourself.
5. The invitation has a cancel link for the visitor. If they cancel, Google tells you both and the time opens up again. To cancel or move a meeting yourself, change it in Google Calendar.

## If booking pauses later

If you remove the app's access in your Google account, or change your Google password, Google may cancel the sign-in. The site then shows that booking is paused, and you get an email about it at most once a day. Run step 4 again and replace `GOOGLE_REFRESH_TOKEN` with the new token.
