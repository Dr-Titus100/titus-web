// The open meeting times on the Book me page. Everything here is plain arithmetic on times, with no
// network calls, so the tests can check every rule (worker/test/booking.test.mjs).
//
// A time is open when all of these hold:
//   - It falls on a bookable day, between the opening and closing hours, in Titus's time zone (Boise).
//     The whole meeting has to end by closing time.
//   - It starts at least NOTICE_HOURS from now, and no later than one month from today.
//   - Nothing in Titus's calendars is busy from BUFFER_MINUTES before it starts to BUFFER_MINUTES after it ends.
//   - No booking made on the site overlaps it, with the same buffer.
//   - That day has fewer than MAX_PER_DAY bookings from the site.

export const RULES = {
  timeZone: "America/Boise",
  // Days of the week as JavaScript numbers them: 0 is Sunday, 1 Monday ... 6 Saturday.
  days: [1, 2, 3, 4, 5, 6],
  // Opening and closing time, as minutes after midnight in Boise: 8 am and 5 pm.
  open: 8 * 60,
  close: 17 * 60,
  // Meeting lengths a visitor can pick, in minutes. An hour is the longest.
  lengths: [15, 30, 45, 60],
  // Meetings start on the quarter hour.
  step: 15,
  bufferMinutes: 10,
  noticeHours: 48,
  aheadMonths: 1,
  maxPerDay: 3,
};

const MINUTE = 60 * 1000;

// The year, month, day, weekday, hour and minute at one instant in a time zone.
const partsCache = new Map();
function formatter(timeZone) {
  let f = partsCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "short",
    });
    partsCache.set(timeZone, f);
  }
  return f;
}
const WEEKDAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
export function zoned(ms, timeZone) {
  const p = {};
  for (const { type, value } of formatter(timeZone).formatToParts(new Date(ms))) p[type] = value;
  return {
    year: +p.year, month: +p.month, day: +p.day, weekday: WEEKDAYS[p.weekday],
    hour: +p.hour, minute: +p.minute, second: +p.second,
  };
}

// The instant when the clock in a time zone shows this date and time. Daylight saving moves the offset,
// so the guess is checked and corrected once. Boise changes clocks at 2 am, outside bookable hours.
export function fromZoned(year, month, day, minutes, timeZone) {
  const wall = Date.UTC(year, month - 1, day, 0, minutes);
  let guess = wall;
  for (let i = 0; i < 2; i++) {
    const z = zoned(guess, timeZone);
    const shown = Date.UTC(z.year, z.month - 1, z.day, z.hour, z.minute, z.second);
    guess += wall - shown;
  }
  return guess;
}

// "2027-01-04" for a date in Boise.
export const dateKey = (z) => `${z.year}-${String(z.month).padStart(2, "0")}-${String(z.day).padStart(2, "0")}`;

// The calendar dates from today to the same date next month, in the time zone.
function datesAhead(now, rules) {
  const today = zoned(now, rules.timeZone);
  const last = new Date(Date.UTC(today.year, today.month - 1 + rules.aheadMonths, today.day));
  // When next month is shorter (31 January to 28 February), JavaScript rolls over. Step back to the month's last day.
  const wantMonth = (today.month - 1 + rules.aheadMonths) % 12;
  if (last.getUTCMonth() !== wantMonth) last.setUTCDate(0);
  const out = [];
  for (let d = new Date(Date.UTC(today.year, today.month - 1, today.day)); d <= last; d.setUTCDate(d.getUTCDate() + 1)) {
    out.push({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), weekday: d.getUTCDay() });
  }
  return out;
}

// Merges overlapping or touching intervals, each { start, end } in milliseconds, sorted by start.
export function merge(intervals) {
  const sorted = intervals.filter((i) => i.end > i.start).sort((a, b) => a.start - b.start);
  const out = [];
  for (const i of sorted) {
    const last = out[out.length - 1];
    if (last && i.start <= last.end) last.end = Math.max(last.end, i.end);
    else out.push({ start: i.start, end: i.end });
  }
  return out;
}

// The open start times for a meeting of `length` minutes.
//   now       the current time in milliseconds
//   busy      [{ start, end }] in milliseconds: busy times from Titus's calendars
//   bookings  [{ start, end }] in milliseconds: bookings made on the site that still hold their time
// Returns [{ date: "2027-01-04", slots: [ms, ...] }], one entry for every bookable date in the window,
// with an empty list on a date that is full.
export function openSlots({ now, length, busy = [], bookings = [], rules = RULES }) {
  if (!rules.lengths.includes(length)) throw new RangeError(`length must be one of ${rules.lengths.join(", ")}`);
  const buffer = rules.bufferMinutes * MINUTE;
  const blocked = merge([...busy, ...bookings].map((b) => ({ start: b.start - buffer, end: b.end + buffer })));
  const earliest = now + rules.noticeHours * 60 * MINUTE;

  // Site bookings on each Boise date, for the daily limit.
  const perDay = new Map();
  for (const b of bookings) {
    const key = dateKey(zoned(b.start, rules.timeZone));
    perDay.set(key, (perDay.get(key) || 0) + 1);
  }

  const days = [];
  for (const d of datesAhead(now, rules)) {
    if (!rules.days.includes(d.weekday)) continue;
    const key = dateKey(d);
    const slots = [];
    if ((perDay.get(key) || 0) < rules.maxPerDay) {
      for (let m = rules.open; m + length <= rules.close; m += rules.step) {
        const start = fromZoned(d.year, d.month, d.day, m, rules.timeZone);
        const end = start + length * MINUTE;
        if (start < earliest) continue;
        if (blocked.some((b) => start < b.end && end > b.start)) continue;
        slots.push(start);
      }
    }
    days.push({ date: key, slots });
  }
  return days;
}
