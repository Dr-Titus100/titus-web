// Signs Titus in to Google once and prints the refresh token the booking Worker uses to read his
// calendars and, later, to add approved meetings to them. Run it on your own computer:
//
//   GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... node scripts/google-calendar-auth.mjs
//
// It opens a small server on this computer only (127.0.0.1), prints a Google sign-in link, and waits.
// After you sign in and allow access, Google sends the browser back to that server, and the script
// prints the refresh token. Save it in Cloudflare as the GOOGLE_REFRESH_TOKEN secret. The token never
// leaves your computer any other way, and the script writes nothing to disk.
//
// The steps around it are in docs/booking-setup.md.

import http from "node:http";
import { randomBytes } from "node:crypto";

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET first. docs/booking-setup.md says where to find them.");
  process.exit(1);
}

// Busy and free times, adding events to the calendar for approved bookings, and sending decline emails
// to visitors from your Gmail. gmail.send can send mail but can't read any. Nothing else.
const SCOPES = [
  "https://www.googleapis.com/auth/calendar.freebusy",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/gmail.send",
];
const state = randomBytes(16).toString("hex");

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  if (url.pathname !== "/callback") { res.writeHead(404).end(); return; }
  const done = (status, text) => { res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" }).end(text); };
  if (url.searchParams.get("state") !== state) return done(400, "This sign-in link is out of date. Run the script again.");
  if (url.searchParams.get("error")) {
    done(400, `Google said: ${url.searchParams.get("error")}. You can close this tab.`);
    console.error(`Sign-in stopped: ${url.searchParams.get("error")}`);
    server.close();
    return;
  }
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: url.searchParams.get("code") || "",
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    const data = await tokenRes.json();
    if (!data.refresh_token) throw new Error(data.error_description || data.error || "Google sent no refresh token");
    done(200, "Done. Go back to the terminal for the token. You can close this tab.");
    console.log("\nYour refresh token is on the next line. Save it as the GOOGLE_REFRESH_TOKEN secret in Cloudflare:\n");
    console.log(data.refresh_token);
    console.log("\nKeep it private. Anyone with it, the client id and the client secret can read and add events in your calendar.");
  } catch (err) {
    done(500, "Something went wrong. The terminal has the details.");
    console.error(`Sign-in failed: ${err.message}`);
  }
  server.close();
});

let redirectUri = "";
server.listen(0, "127.0.0.1", () => {
  redirectUri = `http://127.0.0.1:${server.address().port}/callback`;
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPES.join(" "),
    // offline and consent make Google send a refresh token, even if you signed in before.
    access_type: "offline",
    prompt: "consent",
    state,
  }).toString();
  console.log("Open this link in your browser, sign in with the Google account whose calendar the site should read, and allow access:\n");
  console.log(auth.toString());
  console.log("\nWaiting for Google...");
});
