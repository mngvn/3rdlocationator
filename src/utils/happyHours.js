export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const OSM_DAYS = ["mo", "tu", "we", "th", "fr", "sa", "su"];

function parseDays(text) {
  const days = new Set();
  for (const part of text.toLowerCase().split(",")) {
    const [start, end = start] = part.split("-").map((p) => OSM_DAYS.indexOf(p.trim()));
    if (start < 0 || end < 0) continue;
    // Step forward from start to end so ranges like "Fr-Mo" wrap the week.
    for (let i = start; ; i = (i + 1) % 7) {
      days.add(DAYS[i]);
      if (i === end) break;
    }
  }
  return DAYS.filter((d) => days.has(d));
}

const DAY_SPEC = "[A-Za-z]{2}(?:\\s*[-,]\\s*[A-Za-z]{2})*";
const TIME_RANGE = "\\d{1,2}:\\d{2}\\s*-\\s*\\d{1,2}:\\d{2}";
const RULE = new RegExp(`^(?:(${DAY_SPEC})\\s+)?(${TIME_RANGE}(?:\\s*,\\s*${TIME_RANGE})*)$`);

// Parses OpenStreetMap's opening_hours style, for example
// "Mo-Fr 16:00-19:00; Sa,Su 14:00-17:00,21:00-23:00". A rule without days
// applies every day. Rules it does not understand are skipped.
export function parseOsmHappyHours(text) {
  if (typeof text !== "string") return [];
  const entries = [];
  for (const rule of text.split(";")) {
    const match = RULE.exec(rule.trim());
    if (!match) continue;
    const days = match[1] ? parseDays(match[1]) : [...DAYS];
    if (!days.length) continue;
    for (const range of match[2].split(",")) {
      const [start, end] = range.split("-").map((t) => t.trim().padStart(5, "0"));
      entries.push({ days, start, end, note: "" });
    }
  }
  return entries;
}

// Early versions of the app stored a bare list of entries.
export function normalizeHappyHour(stored) {
  if (!stored) return null;
  if (Array.isArray(stored)) return { status: stored.length ? "known" : "unknown", entries: stored };
  return stored;
}

export function todaysHappyHours(happyHour, now = new Date()) {
  if (happyHour?.status !== "known") return [];
  const today = DAYS[(now.getDay() + 6) % 7]; // getDay() starts on Sunday
  return (happyHour.entries || []).filter((e) => e.days.includes(today));
}

function formatTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString([], {
    hour: "numeric",
    ...(m ? { minute: "2-digit" } : {}),
  });
}

export function formatHappyHour({ start, end, note }) {
  return `${formatTime(start)} – ${formatTime(end)}${note ? ` · ${note}` : ""}`;
}
