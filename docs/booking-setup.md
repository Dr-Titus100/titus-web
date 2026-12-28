# Setting up the Book me page's calendar connection

The booking Worker reads busy times from your Google calendars and, once the booking form arrives, adds approved meetings to your calendar. It needs a Google Cloud project that you own and one sign-in from you. This takes about 20 minutes, and you only do it once.

Use the Google account for your public Gmail address in every step.

## 1. Create the Google Cloud project

1. Open [console.cloud.google.com](https://console.cloud.google.com) and sign in.
2. Open the project menu at the top, choose **New project**, name it `titus-web booking` and click **Create**. Make sure the new project is selected in the menu afterwards.
3. Open [the Google Calendar API page](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com) and click **Enable**.
4. Open [the Gmail API page](https://console.cloud.google.com/apis/library/gmail.googleapis.com) and click **Enable**. The site uses it only to send decline emails.

## 2. Set up the sign-in screen

1. Open **Google Auth Platform** (search for "OAuth consent screen" at the top if you can't find it) and click **Get started**.
2. App name `titusnyarkonde.com bookings`. User support email and contact email: your Gmail address. Audience: **External**. Accept the policy and click **Create**.
3. Under **Data access**, click **Add or remove scopes** and tick these three.
   - `.../auth/calendar.freebusy`
   - `.../auth/calendar.events`
   - `.../auth/gmail.send` (sends decline emails from your Gmail. It can't read your mail.)

   Click **Update**, then **Save**.
4. Under **Audience**, click **Publish app** and confirm. The status should read **In production**.

The last step matters. While the app is in testing, Google cancels the sign-in after 7 days and booking would pause every week. Google doesn't need to review an app that only you sign in to, so you'll see a warning instead, explained in step 4.

## 3. Create the client

1. Under **Clients**, click **Create client**.
2. Application type: **Desktop app**. Name: `booking sign-in`. Click **Create**.
3. Copy the **Client ID** and the **Client secret** into a private note. You need them twice below.

## 4. Sign in once

On your Mac, in Terminal, from your copy of the titus-web folder:

```
GOOGLE_CLIENT_ID='paste the client id' GOOGLE_CLIENT_SECRET='paste the client secret' node scripts/google-calendar-auth.mjs
```

1. The script prints a link. Open it and pick your Gmail account.
2. Google warns that it hasn't verified the app. It's your own app, so click **Advanced**, then **Go to titusnyarkonde.com bookings**.
3. Allow both calendar permissions.
4. The browser says "Done" and the Terminal prints a long refresh token. Copy it.

## 5. Add the Boise State calendar

Google can only read calendars it holds, so the Boise State calendar has to be added to Google Calendar as a subscription.

1. In Outlook on the web, open **Settings**, then **Calendar**, then **Shared calendars**.
2. Under **Publish a calendar**, pick your calendar, choose **Can view when I'm busy**, and click **Publish**.
3. Copy the **ICS** link. Leave the HTML link alone.
4. In Google Calendar, next to **Other calendars**, click **+**, then **From URL**. Paste the link and click **Add calendar**.
5. Open the new calendar's **Settings**, scroll to **Integrate calendar** and copy the **Calendar ID**. It ends in `@import.calendar.google.com`.

Google refreshes a subscribed calendar every few hours, so a Boise State meeting added this morning may not block time on the site until later in the day. You approve every booking, so you can decline one that clashes.

If Boise State has turned off publishing, the Publish section is missing. In that case skip this step, and the site checks your Gmail calendar only.

## 6. Save the secrets in Cloudflare

In the Cloudflare dashboard, open **Workers & Pages**, then **titus-web**, then **Settings**, then **Variables and Secrets**. Add each of these as type **Secret**:

| Name | Value |
| --- | --- |
| `GOOGLE_CLIENT_ID` | the client id from step 3 |
| `GOOGLE_CLIENT_SECRET` | the client secret from step 3 |
| `GOOGLE_REFRESH_TOKEN` | the refresh token from step 4 |
| `GOOGLE_CALENDAR_IDS` | `primary,` followed by the Calendar ID from step 5, with no spaces. Just `primary` if you skipped step 5 |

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
- An error page that mentions a calendar means Google can't read one of the calendars in `GOOGLE_CALENDAR_IDS`. Check the Calendar ID from step 5.

## How a booking works

1. A visitor picks a time and sends the form. You get an email with the request and a link.
2. The link opens a page with **Approve** and **Decline**. Open it on any device. The link works only for that booking.
3. When you approve, the Worker adds the meeting to your Google Calendar with the visitor as a guest, and Google emails you both the invitation. A Google Meet booking gets a new Meet link. A Zoom or Teams booking gets your link from the secrets above.
4. To decline, write a reason in the box and click **Decline and email the reason**. The time opens up again, and the visitor gets your reason by email from your Gmail, in the language they booked in. If you signed in before the Gmail permission was added, run step 4 again and replace `GOOGLE_REFRESH_TOKEN`. Until then, the page shows your reason so you can email it yourself.
5. The invitation has a cancel link for the visitor. If they cancel, Google tells you both and the time opens up again. To cancel or move a meeting yourself, change it in Google Calendar.

## If booking pauses later

If you remove the app's access in your Google account, or change your Google password, Google may cancel the sign-in. The site then shows that booking is paused, and you get an email about it at most once a day. Run step 4 again and replace `GOOGLE_REFRESH_TOKEN` with the new token.
