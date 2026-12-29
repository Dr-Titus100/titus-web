// Booking requests, Titus's approval and cancellations.
//
//   POST /api/booking/request   a visitor asks for a time. It must still be open, and it then waits for Titus.
//   GET  /api/booking/decide    the page Titus opens from his email, with Approve and Decline buttons
//   POST /api/booking/decide    approves or declines. Approving adds the meeting to his Google calendar,
//                               and Google emails the invitation to the visitor.
//   GET  /api/booking/cancel    the page a visitor opens from the link in the invitation
//   POST /api/booking/cancel    cancels the booking. Google emails the cancellation to the visitor, and
//                               Titus gets an email too.
//
// Every email to a visitor comes from Google Calendar. On Cloudflare's free plan the site itself can
// email only Titus's own verified address (NOTIFY_TO), so the visitor gets nothing when Titus declines.
// The Book me page says so.
//
// The links in emails carry a random token. Only its SHA-256 hash is stored, so the database alone
// can't approve or cancel anything. GET only shows a page, and the change happens on POST, so a mail
// program that opens links to scan them changes nothing.
//
// Secrets: ZOOM_LINK and TEAMS_LINK, Titus's fixed meeting links. They go only into invitations. Without
// one, that choice is turned off.

import { RULES, openSlots, zoned, fromZoned } from "./slots.js";
import { GoogleAuthError, GmailScopeError, busyTimes, googleReady, createEvent, deleteEvent, sendGmail } from "./google.js";
import { bookingsTable, heldBookings, forgetBusy, platformsOn } from "./index.js";

const MINUTE = 60 * 1000;
const LANGS = ["en", "es", "fr"];
const MAX = { name: 60, email: 254, topic: 500, comments: 1000 };
// A visitor can name up to this many other people. Those with an email get the invitation too.
const MAX_GUESTS = 5;
const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;
// While these statuses hold a booking, it blocks its time and counts toward the day's limit.
const HOLDING = "('pending', 'approved')";

const tidyLine = (v) => String(v ?? "").normalize("NFC").replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, " ").replace(/\s+/g, " ").trim();
const tidyText = (v) => String(v ?? "").normalize("NFC").replace(/\r\n?/g, "\n")
  .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "").replace(/\n{3,}/g, "\n\n").trim();

// Guests arrive as [{ name, email }], where email may be empty when the visitor doesn't know it.
// Returns the tidied list, or null when it isn't valid. The visitor's own email is dropped from the list,
// and so is a second guest with the same email.
export function readGuests(value, visitorEmail) {
  if (value == null || value === "") return [];
  if (!Array.isArray(value) || value.length > MAX_GUESTS) return null;
  const seen = new Set([visitorEmail]);
  const out = [];
  for (const g of value) {
    if (!g || typeof g !== "object") return null;
    const name = tidyLine(g.name);
    const email = tidyLine(g.email).toLowerCase();
    if (!name && !email) continue;
    if (!name || name.length > MAX.name) return null;
    if (email && (email.length > MAX.email || !EMAIL.test(email))) return null;
    if (email && seen.has(email)) { out.push({ name, email: "" }); continue; }
    if (email) seen.add(email);
    out.push({ name, email });
  }
  return out;
}
// Saved guests are JSON. Bookings made before guests had emails hold plain text, which is shown as it is.
export function savedGuests(text) {
  if (!text) return [];
  try {
    const list = JSON.parse(text);
    if (Array.isArray(list)) return list.filter((g) => g && g.name).map((g) => ({ name: String(g.name), email: String(g.email || "") }));
  } catch {}
  return [{ name: String(text), email: "" }];
}
// "Ama Mensah (ama@example.com), Kofi Owusu" for Titus. The invitation shows names only, because
// guests can't see each other's addresses.
const guestLine = (list, withEmail) => list.map((g) => (withEmail && g.email ? `${g.name} (${g.email})` : g.name)).join(", ");

function randomToken() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// Columns added after the bookings table first shipped.
const columnsReady = new WeakSet();
async function bookingColumns(d1) {
  await bookingsTable(d1);
  if (columnsReady.has(d1)) return;
  const { results } = await d1.prepare("PRAGMA table_info(bookings)").all();
  const have = new Set(results.map((c) => c.name));
  for (const [col, type] of [["decide_hash", "TEXT"], ["cancel_hash", "TEXT"], ["event_id", "TEXT"], ["decided_at", "TEXT"], ["decline_reason", "TEXT"]]) {
    if (have.has(col)) continue;
    try { await d1.prepare(`ALTER TABLE bookings ADD COLUMN ${col} ${type}`).run(); } catch (err) { if (!/duplicate column/i.test(String(err && err.message))) throw err; }
  }
  columnsReady.add(d1);
}

// The first and last instants of the Boise date that `ms` falls on.
function boiseDay(ms) {
  const z = zoned(ms, RULES.timeZone);
  const start = fromZoned(z.year, z.month, z.day, 0, RULES.timeZone);
  const next = new Date(Date.UTC(z.year, z.month - 1, z.day + 1));
  return { start, end: fromZoned(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), 0, RULES.timeZone) };
}

// helpers: { db, json, overLimit, ip, turnstile, notifyFrom } from worker/index.js
export async function requestBooking(request, url, env, ctx, helpers, fetcher = fetch, now = Date.now()) {
  const { db, json, overLimit, ip } = helpers;
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return json({ error: "origin" }, 403);
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) return json({ error: "type" }, 415);
  if (Number(request.headers.get("Content-Length") || 0) > 16_000) return json({ error: "size" }, 413);
  if (await overLimit(env.BOOKING_REQUEST_LIMIT, ip(request))) return json({ error: "busy" }, 429);

  let input;
  try { input = await request.json(); } catch { return json({ error: "invalid" }, 400); }
  if (!input || typeof input !== "object") return json({ error: "invalid" }, 400);
  // The hidden "trap" box is for bots. They get a quiet success and nothing is saved.
  if (input.trap) return json({ status: "pending" }, 202);

  const start = Date.parse(String(input.start || ""));
  const length = Number(input.length);
  const platform = String(input.platform || "");
  const name = tidyLine(input.name);
  const email = tidyLine(input.email).toLowerCase();
  const topic = tidyText(input.topic);
  const comments = tidyText(input.comments);
  const lang = LANGS.includes(input.lang) ? input.lang : "en";
  if (!Number.isFinite(start)) return json({ error: "time" }, 400);
  if (!RULES.lengths.includes(length)) return json({ error: "length" }, 400);
  if (!platformsOn(env).includes(platform)) return json({ error: "platform" }, 400);
  if (!name || name.length > MAX.name) return json({ error: "name" }, 400);
  if (email.length > MAX.email || !EMAIL.test(email)) return json({ error: "email" }, 400);
  if (!topic || topic.length > MAX.topic) return json({ error: "topic" }, 400);
  const guestList = readGuests(input.guests, email);
  if (!guestList) return json({ error: "guests" }, 400);
  const guests = guestList.length ? JSON.stringify(guestList) : "";
  if (comments.length > MAX.comments) return json({ error: "comments" }, 400);

  if (env.TURNSTILE_SECRET && !(await helpers.turnstile(env.TURNSTILE_SECRET, String(input.token || ""), ip(request)))) {
    return json({ error: "check" }, 403);
  }
  if (!googleReady(env) || !env.NOTIFY_EMAIL || !env.NOTIFY_TO || !helpers.notifyFrom) return json({ error: "paused" }, 503);
  const d1 = await db(env);
  if (!d1) return json({ error: "unavailable" }, 503);
  await bookingColumns(d1);

  // Check the time again with fresh busy times from Google, not the minute-old copy the page used.
  const end = start + length * MINUTE;
  let busy;
  try {
    busy = await busyTimes(env, start - 2 * 60 * MINUTE, end + 2 * 60 * MINUTE, fetcher);
  } catch (err) {
    if (err instanceof GoogleAuthError) return json({ error: "paused" }, 503);
    throw err;
  }
  const held = await heldBookings(d1, now, now);
  const date = boiseDay(start);
  const day = openSlots({ now, length, busy, bookings: held }).find((d) => {
    const z = zoned(start, RULES.timeZone);
    return d.date === `${z.year}-${String(z.month).padStart(2, "0")}-${String(z.day).padStart(2, "0")}`;
  });
  if (!day || !day.slots.includes(start)) return json({ error: "taken" }, 409);

  // One statement saves the booking only if nothing overlapping was saved a moment ago, the day is
  // still under its limit, and this email address has no other upcoming booking. So two people who
  // pick the same time at once can't both get it.
  const decideToken = randomToken();
  const buffer = RULES.bufferMinutes * MINUTE;
  const saved = await d1.prepare(`INSERT INTO bookings
      (start_at, end_at, length, status, platform, name, email, topic, guests, comments, lang, decide_hash, created_at)
    SELECT ?1, ?2, ?3, 'pending', ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12
    WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE status IN ${HOLDING} AND start_at < ?2 + ?13 AND end_at > ?1 - ?13)
      AND (SELECT COUNT(*) FROM bookings WHERE status IN ${HOLDING} AND start_at >= ?14 AND start_at < ?15) < ?16
      AND NOT EXISTS (SELECT 1 FROM bookings WHERE status IN ${HOLDING} AND email = ?6 AND end_at > ?17)`)
    .bind(start, end, length, platform, name, email, topic, guests || null, comments || null, lang,
      await sha256(decideToken), new Date(now).toISOString(), buffer, date.start, date.end, RULES.maxPerDay, now)
    .run();
  if (!saved.meta || saved.meta.changes !== 1) {
    const mine = await d1.prepare(`SELECT 1 AS x FROM bookings WHERE status IN ${HOLDING} AND email = ? AND end_at > ?`).bind(email, now).first();
    return json({ error: mine ? "already" : "taken" }, 409);
  }
  const id = saved.meta.last_row_id;
  forgetBusy();
  const link = `${url.origin}/api/booking/decide?id=${id}&t=${decideToken}`;
  const send = notifyTitus(env, helpers.notifyFrom, {
    subject: `Booking request from ${name}: ${when(start, "en")}`,
    text: [
      `${name} asked for a ${length} minute meeting on ${platformName(platform, "en")}.`,
      "",
      `When: ${when(start, "en")} (Boise time)`,
      `Email: ${email}`,
      `Topic: ${topic}`,
      ...(guestList.length ? [`Others joining: ${guestLine(guestList, true)}`] : []),
      ...(comments ? [`Comments: ${comments}`] : []),
      "",
      `Approve or decline it here: ${link}`,
      "",
      "The time stays blocked on the site until you decide.",
    ].join("\n"),
  });
  // The email is the only copy of the approve link, so a request Titus never hears about is taken back.
  if (!(await send)) {
    await d1.prepare("DELETE FROM bookings WHERE id = ? AND status = 'pending'").bind(id).run();
    forgetBusy();
    return json({ error: "failed" }, 503);
  }
  return json({ status: "pending" }, 201);
}

// Returns true once the email is sent.
async function notifyTitus(env, from, { subject, text }) {
  if (!env.NOTIFY_EMAIL || !env.NOTIFY_TO || !from) return false;
  try {
    await env.NOTIFY_EMAIL.send({ to: env.NOTIFY_TO, from: { email: from.email, name: "titusnyarkonde.com bookings" }, subject: subject.slice(0, 200), text });
    return true;
  } catch (err) {
    console.error("booking email failed", err && (err.code || err.message));
    return false;
  }
}

const LOCALES = { en: "en-US", es: "es-ES", fr: "fr-FR" };
const LANG_NAMES = { en: "English", es: "Spanish", fr: "French" };
const REASON_MAX = 1000;
export function when(ms, lang) {
  return new Intl.DateTimeFormat(LOCALES[lang] || "en-US", {
    timeZone: RULES.timeZone, weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit",
  }).format(new Date(ms));
}
const platformName = (p) => ({ meet: "Google Meet", zoom: "Zoom", teams: "Microsoft Teams" })[p] || p;

// Words in the invitation and on the cancel page, in the visitor's language.
const W = {
  en: {
    summary: "Meeting with Titus Nyarko Nde",
    topic: "Topic", guests: "Others joining", comments: "Comments",
    join: (p, link) => `Join on ${p}: ${link}`,
    cancel: (link) => `To cancel, open ${link}`,
    optOut: "Can't come? Answer No to this invitation, and Titus will see it.",
    linkSubject: (w) => `Your meeting with Titus on ${w} (Boise time)`,
    linkText: (name, w, link) => `Hi ${name},\n\nYour meeting on ${w}, Boise time, is confirmed, and Google has sent the invitation to you and the people you added.\n\nOnly you get this link. If you need to cancel the meeting for everyone, open ${link}\n\nTitus Nyarko Nde`,
    cancelTitle: "Cancel your meeting with Titus",
    cancelAsk: (w) => `Your meeting is on ${w}, Boise time.`,
    cancelButton: "Cancel the meeting",
    cancelled: "The meeting is cancelled. Google will email you the cancellation, and Titus knows.",
    cancelFailed: "The meeting couldn't be cancelled just now, so it's still booked. Please try again in a few minutes.",
    gone: "This meeting was already cancelled, or it has passed.",
    bad: "This link doesn't work. Use the link in your invitation.",
    declineSubject: (w) => `Your meeting request for ${w} (Boise time)`,
    declineText: (name, w, reason, book) => `Hi ${name},\n\nThanks for asking to meet. I can't take the meeting you asked for on ${w}, Boise time.\n\nThe reason: ${reason}\n\nYou're welcome to pick another time at ${book}, or reply to this email.\n\nTitus Nyarko Nde`,
  },
  es: {
    summary: "Reunión con Titus Nyarko Nde",
    topic: "Tema", guests: "Otras personas", comments: "Comentarios",
    join: (p, link) => `Únete en ${p}: ${link}`,
    cancel: (link) => `Para cancelar, abre ${link}`,
    optOut: "¿No puedes venir? Responde No a esta invitación y Titus lo verá.",
    linkSubject: (w) => `Tu reunión con Titus el ${w} (hora de Boise)`,
    linkText: (name, w, link) => `Hola, ${name}:\n\nTu reunión del ${w}, hora de Boise, está confirmada, y Google envió la invitación a ti y a las personas que añadiste.\n\nSolo tú recibes este enlace. Si necesitas cancelar la reunión para todos, abre ${link}\n\nTitus Nyarko Nde`,
    cancelTitle: "Cancelar tu reunión con Titus",
    cancelAsk: (w) => `Tu reunión es el ${w}, hora de Boise.`,
    cancelButton: "Cancelar la reunión",
    cancelled: "La reunión está cancelada. Google te enviará la cancelación por correo, y Titus ya lo sabe.",
    cancelFailed: "No se pudo cancelar la reunión ahora, así que sigue reservada. Inténtalo de nuevo en unos minutos.",
    gone: "Esta reunión ya estaba cancelada o ya pasó.",
    bad: "Este enlace no funciona. Usa el enlace de tu invitación.",
    declineSubject: (w) => `Tu solicitud de reunión para el ${w} (hora de Boise)`,
    declineText: (name, w, reason, book) => `Hola, ${name}:\n\nGracias por pedir una reunión. No puedo aceptar la reunión que pediste para el ${w}, hora de Boise.\n\nEl motivo: ${reason}\n\nPuedes elegir otra hora en ${book}, o responder a este correo.\n\nTitus Nyarko Nde`,
  },
  fr: {
    summary: "Réunion avec Titus Nyarko Nde",
    topic: "Sujet", guests: "Autres participants", comments: "Commentaires",
    join: (p, link) => `Rejoindre sur ${p} : ${link}`,
    cancel: (link) => `Pour annuler, ouvrez ${link}`,
    optOut: "Vous ne pouvez pas venir ? Répondez Non à cette invitation, et Titus le verra.",
    linkSubject: (w) => `Votre réunion avec Titus le ${w} (heure de Boise)`,
    linkText: (name, w, link) => `Bonjour ${name},\n\nVotre réunion du ${w}, heure de Boise, est confirmée, et Google a envoyé l’invitation à vous et aux personnes que vous avez ajoutées.\n\nVous seul recevez ce lien. Si vous devez annuler la réunion pour tout le monde, ouvrez ${link}\n\nTitus Nyarko Nde`,
    cancelTitle: "Annuler votre réunion avec Titus",
    cancelAsk: (w) => `Votre réunion a lieu le ${w}, heure de Boise.`,
    cancelButton: "Annuler la réunion",
    cancelled: "La réunion est annulée. Google vous enverra l’annulation par e-mail, et Titus est prévenu.",
    cancelFailed: "La réunion n’a pas pu être annulée pour l’instant, elle reste donc réservée. Réessayez dans quelques minutes.",
    gone: "Cette réunion était déjà annulée, ou elle est passée.",
    bad: "Ce lien ne fonctionne pas. Utilisez le lien de votre invitation.",
    declineSubject: (w) => `Votre demande de réunion pour le ${w} (heure de Boise)`,
    declineText: (name, w, reason, book) => `Bonjour ${name},\n\nMerci pour votre demande de réunion. Je ne peux pas accepter la réunion demandée pour le ${w}, heure de Boise.\n\nLa raison : ${reason}\n\nVous pouvez choisir un autre créneau sur ${book}, ou répondre à cet e-mail.\n\nTitus Nyarko Nde`,
  },
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function page(title, body, lang = "en", status = 200) {
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>${esc(title)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1rem;color:#111}h1{font-size:1.4rem}
dl{display:grid;grid-template-columns:max-content 1fr;gap:.25rem 1rem}dt{font-weight:600}dd{margin:0;white-space:pre-wrap}
form{display:inline}button{font:inherit;padding:.6rem 1.1rem;margin:1rem .5rem 0 0;border-radius:.5rem;border:1px solid #111;background:#fff;cursor:pointer}
button.primary{background:#111;color:#fff}@media (prefers-color-scheme:dark){body{background:#000;color:#eee}button{background:#000;color:#eee;border-color:#eee}button.primary{background:#eee;color:#000}}</style>
</head><body><h1>${esc(title)}</h1>${body}</body></html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function readForm(request) {
  const type = request.headers.get("Content-Type") || "";
  if (!type.includes("application/x-www-form-urlencoded")) return null;
  const text = await request.text();
  if (text.length > 2000) return null;
  return new URLSearchParams(text);
}

// Finds the booking a link points to, when its token matches.
async function byToken(d1, id, token, column) {
  if (!/^\d{1,12}$/.test(String(id)) || !/^[0-9a-f]{64}$/.test(String(token))) return null;
  const row = await d1.prepare(`SELECT * FROM bookings WHERE id = ?`).bind(Number(id)).first();
  if (!row || !row[column]) return null;
  return row[column] === (await sha256(token)) ? row : null;
}

// The booking, for the page Titus sees.
function details(b) {
  const rows = [
    ["When", `${when(b.start_at, "en")}, Boise time (${b.length} minutes)`],
    ["Name", b.name], ["Email", b.email], ["Platform", platformName(b.platform)],
    ["Topic", b.topic], ...(b.guests ? [["Others joining", guestLine(savedGuests(b.guests), true)]] : []), ...(b.comments ? [["Comments", b.comments]] : []),
  ];
  return `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;
}

export async function decide(request, url, env, ctx, helpers, fetcher = fetch, now = Date.now()) {
  const d1 = await helpers.db(env);
  if (!d1) return page("Booking", "<p>The database isn't available right now.</p>", "en", 503);
  await bookingColumns(d1);
  const form = request.method === "POST" ? await readForm(request) : url.searchParams;
  if (!form) return page("Booking", "<p>That request wasn't understood.</p>", "en", 400);
  const id = form.get("id");
  const token = form.get("t");
  const b = await byToken(d1, id, token, "decide_hash");
  if (!b) return page("Booking", "<p>This link doesn't work. Use the link in the booking email.</p>", "en", 404);

  if (request.method === "GET") {
    if (b.status !== "pending") return page("Booking", `<p>This booking is already ${esc(b.status)}.</p>${details(b)}`);
    if (b.start_at <= now) return page("Booking", `<p>This meeting's time has passed.</p>${details(b)}`);
    const hidden = `<input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="t" value="${esc(token)}">`;
    return page(`Booking request from ${b.name}`, `${details(b)}
<form method="post">${hidden}<input type="hidden" name="action" value="approve"><button class="primary">Approve and send the invitation</button></form>
<form method="post">${hidden}<input type="hidden" name="action" value="decline">
<p><label for="reason">Reason for declining. The visitor gets it by email from your Gmail, in ${esc(LANG_NAMES[b.lang] || "English")}.</label><br><textarea id="reason" name="reason" required maxlength="${REASON_MAX}" rows="4" style="width:100%;font:inherit"></textarea></p>
<button>Decline and email the reason</button></form>
<p><small>Declining frees the time on the site.</small></p>`);
  }

  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return page("Booking", "<p>That request came from another site.</p>", "en", 403);
  const action = form.get("action");
  if (action === "decline") {
    const reason = String(form.get("reason") || "").replace(/\r\n?/g, "\n").trim();
    if (!reason) return page("Booking", "<p>Write a reason first. The visitor gets it by email. Go back and try again.</p>", "en", 400);
    if (reason.length > REASON_MAX) return page("Booking", `<p>Keep the reason under ${REASON_MAX} characters. Go back and try again.</p>`, "en", 400);
    const r = await d1.prepare("UPDATE bookings SET status = 'declined', decline_reason = ?, decided_at = ? WHERE id = ? AND status = 'pending'")
      .bind(reason, new Date(now).toISOString(), b.id).run();
    if (r.meta.changes !== 1) return page("Booking", `<p>This booking is already ${esc(b.status)}.</p>`);
    forgetBusy();
    const lang = LANGS.includes(b.lang) ? b.lang : "en";
    const w = W[lang];
    const book = `${url.origin}${lang === "en" ? "" : `/${lang}`}/book/`;
    try {
      await sendGmail(env, { to: b.email, subject: w.declineSubject(when(b.start_at, lang)), text: w.declineText(b.name, when(b.start_at, lang), reason, book) }, fetcher);
      return page("Booking declined", `<p>Declined. The time is free again on the site, and ${esc(b.email)} has your reason by email.</p>`);
    } catch (err) {
      console.error("booking decline email failed", err && err.message);
      const why = err instanceof GmailScopeError || err instanceof GoogleAuthError
        ? "The Google sign-in doesn't allow sending email yet. docs/booking-setup.md explains how to sign in again."
        : "Gmail didn't send it.";
      return page("Booking declined", `<p>Declined, and the time is free again on the site. The email to ${esc(b.email)} didn't go out. ${esc(why)} Please write to them yourself. Your reason was:</p><blockquote>${esc(reason)}</blockquote>`);
    }
  }
  if (action !== "approve") return page("Booking", "<p>Pick Approve or Decline.</p>", "en", 400);
  if (b.start_at <= now) return page("Booking", "<p>This meeting's time has passed.</p>", "en", 409);

  // Claim the booking first, so two clicks can't make two calendar events. The event id is fixed per booking
  // and saved now, so a retry after a failure finds the same event at Google, never a second one.
  const cancelToken = randomToken();
  const eventId = (await sha256(`booking:${b.id}:${b.created_at}`)).slice(0, 40);
  const claim = await d1.prepare("UPDATE bookings SET status = 'approved', cancel_hash = ?, event_id = ?, decided_at = ? WHERE id = ? AND status = 'pending'")
    .bind(await sha256(cancelToken), eventId, new Date(now).toISOString(), b.id).run();
  if (claim.meta.changes !== 1) return page("Booking", `<p>This booking is already ${esc(b.status)}.</p>`);

  const lang = LANGS.includes(b.lang) ? b.lang : "en";
  const w = W[lang];
  const joinLink = b.platform === "zoom" ? env.ZOOM_LINK : b.platform === "teams" ? env.TEAMS_LINK : "";
  const cancelLink = `${url.origin}/api/booking/cancel?id=${b.id}&t=${cancelToken}`;
  // Everyone invited sees the description. With guests invited, the cancel link goes to the visitor alone in
  // a separate email, and the description tells guests to answer No if they can't come.
  const invited = savedGuests(b.guests).map((g) => g.email).filter(Boolean);
  const description = [
    `${w.topic}: ${b.topic}`,
    ...(b.guests ? [`${w.guests}: ${guestLine(savedGuests(b.guests), false)}`] : []),
    ...(b.comments ? [`${w.comments}: ${b.comments}`] : []),
    "",
    ...(joinLink ? [w.join(platformName(b.platform), joinLink), ""] : []),
    invited.length ? w.optOut : w.cancel(cancelLink),
  ].join("\n");
  try {
    await createEvent(env, {
      id: eventId,
      summary: `${w.summary} (${b.name})`.slice(0, 200),
      description,
      start: b.start_at,
      end: b.end_at,
      attendee: b.email,
      guests: invited,
      meet: b.platform === "meet",
      requestId: `booking-${b.id}`,
      location: joinLink || undefined,
    }, fetcher);
    forgetBusy();
  } catch (err) {
    // Put it back, so Titus can try again.
    await d1.prepare("UPDATE bookings SET status = 'pending', cancel_hash = NULL, decided_at = NULL WHERE id = ?").bind(b.id).run();
    console.error("booking approve failed", err && err.message);
    const why = err instanceof GoogleAuthError ? "The Google sign-in has expired. docs/booking-setup.md explains how to renew it." : "Google didn't add the meeting.";
    return page("Booking not approved yet", `<p>${esc(why)} The booking is still waiting. Try again in a minute.</p>`, "en", 502);
  }
  const done = `<p>Approved. Google is emailing the invitation to ${esc([b.email, ...invited].join(", "))}, and the meeting is in your calendar.</p>`;
  if (!invited.length) return page("Booking approved", `${done}${details(b)}`);
  try {
    await sendGmail(env, { to: b.email, subject: w.linkSubject(when(b.start_at, lang)), text: w.linkText(b.name, when(b.start_at, lang), cancelLink) }, fetcher);
    return page("Booking approved", `${done}<p>${esc(b.email)} also has the cancel link by email from your Gmail. The guests can only answer No.</p>${details(b)}`);
  } catch (err) {
    console.error("booking cancel-link email failed", err && err.message);
    return page("Booking approved", `${done}<p>The email with the cancel link didn't reach ${esc(b.email)}, so please send it to them yourself. Only they should get it:</p><p><a href="${esc(cancelLink)}">${esc(cancelLink)}</a></p>${details(b)}`);
  }
}

export async function cancel(request, url, env, ctx, helpers, fetcher = fetch, now = Date.now()) {
  const d1 = await helpers.db(env);
  if (!d1) return page("Booking", "<p>The database isn't available right now.</p>", "en", 503);
  await bookingColumns(d1);
  const form = request.method === "POST" ? await readForm(request) : url.searchParams;
  const id = form && form.get("id");
  const token = form && form.get("t");
  const b = form ? await byToken(d1, id, token, "cancel_hash") : null;
  if (!b) return page(W.en.cancelTitle, `<p>${W.en.bad}</p>`, "en", 404);
  const lang = LANGS.includes(b.lang) ? b.lang : "en";
  const w = W[lang];
  const open = b.status === "approved" && b.start_at > now;
  if (request.method === "GET") {
    if (!open) return page(w.cancelTitle, `<p>${esc(w.gone)}</p>`, lang);
    return page(w.cancelTitle, `<p>${esc(w.cancelAsk(when(b.start_at, lang)))}</p>
<form method="post"><input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="t" value="${esc(token)}"><button class="primary">${esc(w.cancelButton)}</button></form>`, lang);
  }
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return page(w.cancelTitle, `<p>${esc(w.bad)}</p>`, lang, 403);
  if (!open) return page(w.cancelTitle, `<p>${esc(w.gone)}</p>`, lang);
  // Remove the calendar event first. If Google fails, the booking stays approved and the visitor can try again.
  if (b.event_id) {
    try { await deleteEvent(env, b.event_id, fetcher); } catch (err) {
      console.error("booking cancel: event delete failed", err && err.message);
      return page(w.cancelTitle, `<p>${esc(w.cancelFailed)}</p>`, lang, 502);
    }
  }
  const r = await d1.prepare("UPDATE bookings SET status = 'cancelled', decided_at = ? WHERE id = ? AND status = 'approved'").bind(new Date(now).toISOString(), b.id).run();
  if (r.meta.changes !== 1) return page(w.cancelTitle, `<p>${esc(w.gone)}</p>`, lang);
  forgetBusy();
  const send = notifyTitus(env, helpers.notifyFrom, {
    subject: `${b.name} cancelled the meeting on ${when(b.start_at, "en")}`,
    text: `${b.name} (${b.email}) cancelled the ${b.length} minute meeting on ${when(b.start_at, "en")}, Boise time. It's gone from your calendar and the time is free again on the site.`,
  });
  if (ctx && ctx.waitUntil) ctx.waitUntil(send); else await send;
  return page(w.cancelTitle, `<p>${esc(w.cancelled)}</p>`, lang);
}
