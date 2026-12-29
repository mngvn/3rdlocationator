import { DAYS, formatTime, parseDays, parseRanges, toMinutes } from "./openingHours.js";

const RULE = /^(?:([A-Za-z][A-Za-z,\-\s]*?)\s+)?(\d.*)$/;

// Parses OpenStreetMap's opening_hours style, for example
// "Mo-Fr 16:00-19:00; Sa,Su 14:00-17:00,21:00-23:00". A rule without days
// applies every day. Rules it does not understand are skipped.
export function parseOsmHappyHours(text) {
  if (typeof text !== "string") return [];
  const entries = [];
  for (const rule of text.split(";")) {
    const [, daySpec, times] = RULE.exec(rule.trim()) || [];
    const ranges = times && parseRanges(times);
    const days = daySpec ? parseDays(daySpec) : [0, 1, 2, 3, 4, 5, 6];
    if (!ranges || !days?.length) continue;
    for (const { start, end } of ranges) {
      entries.push({ days: days.map((d) => DAYS[d]), start, end, note: "" });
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

// `now` comes from utils/clock.js
export function todaysHappyHours(happyHour, now) {
  if (happyHour?.status !== "known") return [];
  return (happyHour.entries || []).filter((e) => e.days.includes(DAYS[now.day]));
}

export function formatHappyHour({ start, end, note }) {
  return `${formatTime(toMinutes(start))} – ${formatTime(toMinutes(end))}${note ? ` · ${note}` : ""}`;
}
