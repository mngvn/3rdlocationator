import { useEffect, useState } from "react";
import { regionNow } from "../utils/clock.js";

// The region's local time, kept current while the page is open. The object
// only changes when the minute does.
export function useClock() {
  const [now, setNow] = useState(() => regionNow());
  useEffect(() => {
    const id = setInterval(() => {
      const next = regionNow();
      setNow((prev) => (prev.day === next.day && prev.minutes === next.minutes ? prev : next));
    }, 10_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
