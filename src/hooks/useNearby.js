import { useEffect, useState } from "react";
import { fetchUpcomingEvents } from "../utils/events.js";
import { fetchRadarFrame, fetchWeather } from "../utils/weather.js";

// Runs `fetcher(home)` whenever the searched location changes. These are
// extras, so a failure shows nothing rather than an error.
function useForLocation(home, fetcher, empty) {
  const [data, setData] = useState(empty);
  useEffect(() => {
    setData(empty);
    if (!home) return;
    let cancelled = false;
    fetcher(home)
      .then((result) => { if (!cancelled) setData(result); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [home?.lat, home?.lon]);
  return data;
}

const NO_EVENTS = [];

export const useWeather = (home) => useForLocation(home, fetchWeather, null);
export const useEvents = (home) => useForLocation(home, fetchUpcomingEvents, NO_EVENTS);

const RADAR_REFRESH_MS = 5 * 60 * 1000;

export function useRadar(on) {
  const [frame, setFrame] = useState(null);
  useEffect(() => {
    if (!on) {
      setFrame(null);
      return;
    }
    let cancelled = false;
    const load = () =>
      fetchRadarFrame()
        .then((next) => { if (!cancelled && next) setFrame(next); })
        .catch(() => {});
    load();
    const id = setInterval(load, RADAR_REFRESH_MS);
    return () => { cancelled = true; clearInterval(id); };
  }, [on]);
  return frame;
}
