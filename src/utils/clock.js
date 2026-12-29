import { REGION } from "../data/region.js";
import { DAYS } from "./openingHours.js";

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: REGION.timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

// The region's local time as { day: 0 (Monday) to 6, minutes since midnight }.
// Not the device's: someone planning a visit from elsewhere should still see
// what is open there.
export function regionNow(date = new Date()) {
  const parts = Object.fromEntries(formatter.formatToParts(date).map((p) => [p.type, p.value]));
  return { day: DAYS.indexOf(parts.weekday), minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}
