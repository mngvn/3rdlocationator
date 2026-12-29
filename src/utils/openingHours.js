// Reads the common part of OpenStreetMap's opening_hours format:
// https://wiki.openstreetmap.org/wiki/Key:opening_hours
//
// The full format also has seasons, sunsets, comments and more. Anything
// outside the common part makes the whole text "unknown": saying nothing is
// better than sending someone to a closed door.

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const OSM_DAYS = ["mo", "tu", "we", "th", "fr", "sa", "su"];
const HOLIDAYS = ["ph", "sh"];
const DAY = 24 * 60;
const WEEK = 7 * DAY;

// "Mo-We,Sa" → [0, 1, 2, 5]. Holidays are dropped; null means unreadable.
export function parseDays(text) {
  const days = new Set();
  for (const part of text.toLowerCase().split(",").map((p) => p.trim())) {
    if (HOLIDAYS.includes(part)) continue;
    const [start, end = start, extra] = part.split("-").map((p) => OSM_DAYS.indexOf(p.trim()));
    if (start < 0 || end < 0 || extra !== undefined) return null;
    // Step forward from start to end so ranges like "Fr-Mo" wrap the week.
    for (let d = start; ; d = (d + 1) % 7) {
      days.add(d);
      if (d === end) break;
    }
  }
  return [...days].sort();
}

export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

// "9:00-12:00, 13:00-17:00" → [{ start: "09:00", end: "12:00" }, …] or null.
export function parseRanges(text) {
  const ranges = text.split(",").map((part) => {
    const match = /^(\d{1,2}:[0-5]\d)\s*-\s*(\d{1,2}:[0-5]\d)$/.exec(part.trim());
    if (!match) return null;
    const [start, end] = [match[1], match[2]].map((t) => t.padStart(5, "0"));
    return toMinutes(start) <= DAY && toMinutes(end) <= 2 * DAY ? { start, end } : null;
  });
  return ranges.includes(null) ? null : ranges;
}

// → seven lists of [start, end] in minutes, Monday first; null if unreadable.
// A range that runs past midnight ends after 1440.
function parseWeek(text) {
  if (text === "24/7") return DAYS.map(() => [[0, DAY]]);
  const week = DAYS.map(() => []);
  const rules = text
    .replace(/[–—]/g, "-")
    // A comma between complete rules adds to the week; ";" replaces days.
    .replace(/(\d|off|closed)\s*,\s*(?=[A-Za-z]{2}\b)/gi, "$1;+")
    .split(";")
    .map((r) => r.trim())
    .filter(Boolean);
  if (!rules.length) return null;

  for (const rule of rules) {
    const adds = rule.startsWith("+");
    const match = /^(?:([A-Za-z]{2}(?:\s*[-,]\s*[A-Za-z]{2})*)\s+)?(off|closed|\d.*)$/i.exec(rule.replace(/^\+\s*/, ""));
    if (!match) return null;
    const days = match[1] ? parseDays(match[1]) : [0, 1, 2, 3, 4, 5, 6];
    const ranges = /^\d/.test(match[2]) ? parseRanges(match[2]) : [];
    if (!days || !ranges) return null;
    const minutes = ranges.map(({ start, end }) => {
      const [from, to] = [toMinutes(start), toMinutes(end)];
      return [from, to <= from ? to + DAY : to];
    });
    // "off" always clears the day, even after a comma.
    for (const d of days) week[d] = adds && minutes.length ? [...week[d], ...minutes] : minutes;
  }
  return week;
}

// Thousands of venues share a few hundred texts, and this runs every minute.
const cache = new Map();

function read(text) {
  if (!cache.has(text)) {
    const week = parseWeek(text.trim());
    // Last week through next week on one line, so that nights crossing
    // midnight or Sunday need no special cases.
    const spans = [];
    const all = week && [-WEEK, 0, WEEK]
      .flatMap((offset) => week.flatMap((ranges, d) => ranges.map(([s, e]) => [offset + d * DAY + s, offset + d * DAY + e])))
      .sort((a, b) => a[0] - b[0]);
    for (const [s, e] of all || []) {
      const last = spans.at(-1);
      if (last && s <= last[1]) last[1] = Math.max(last[1], e);
      else spans.push([s, e]);
    }
    cache.set(text, week && { week, spans });
  }
  return cache.get(text);
}

export function formatTime(minutes) {
  const m = minutes % DAY;
  return new Date(2000, 0, 1, Math.floor(m / 60), m % 60).toLocaleTimeString("en-US", {
    hour: "numeric",
    ...(m % 60 ? { minute: "2-digit" } : {}),
  });
}

// → { open, text }, or null when the hours are missing or unreadable.
export function openStatus(text, now) {
  const hours = text ? read(text) : null;
  if (!hours) return null;
  const t = now.day * DAY + now.minutes;
  const current = hours.spans.find(([s, e]) => s <= t && t < e);
  if (current) {
    const allDay = current[1] - t >= DAY;
    return { open: true, text: allDay ? "Open 24 hours" : `Open until ${formatTime(current[1])}` };
  }
  const next = hours.spans.find(([s]) => s > t);
  if (!next) return { open: false, text: "Closed" };
  const daysAhead = Math.floor(next[0] / DAY) - now.day;
  const day = daysAhead === 0 ? "" : daysAhead === 1 ? "tomorrow " : `${DAYS[(now.day + daysAhead) % 7]} `;
  return { open: false, text: `Closed, opens ${day}${formatTime(next[0])}` };
}

// → [{ day, text }] Monday first, or null when unreadable.
export function weekHours(text) {
  const hours = text ? read(text) : null;
  return hours && hours.week.map((ranges, d) => ({
    day: DAYS[d],
    text: !ranges.length ? "Closed" : ranges
      .map(([s, e]) => (e - s >= DAY ? "24 hours" : `${formatTime(s)} – ${formatTime(e)}`))
      .join(", "),
  }));
}
