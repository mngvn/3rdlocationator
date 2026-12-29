import { useCallback, useRef, useState } from "react";
import { SPORT_ARENAS } from "../data/eventCenters";
import { bboxContains, expandBbox, inBbox } from "../utils/bbox.js";
import { searchVenuesBbox } from "../utils/overpass.js";

export const MIN_VENUE_ZOOM = 12;

// Loads the venues for the area on screen. Slightly more than the visible area
// is fetched, so small pans are free. Once the user wanders outside it we set
// `stale` and let them decide when to spend another request.
export function useVenues(onLoaded) {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [stale, setStale] = useState(false);
  const cache = useRef(null); // { bbox, venues }
  const lastBounds = useRef(null);
  const request = useRef(null);
  const onLoadedRef = useRef(onLoaded);
  onLoadedRef.current = onLoaded;

  const load = useCallback(async (bounds) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const bbox = expandBbox(bounds, 1.3);
    setLoading(true);
    setError(false);
    try {
      const found = await searchVenuesBbox(bbox, controller.signal);
      if (controller.signal.aborted) return;
      const all = found.concat(SPORT_ARENAS.filter((a) => inBbox(bbox, a)));
      cache.current = { bbox, venues: all };
      setVenues(all);
      setStale(false);
      onLoadedRef.current?.(found);
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (request.current === controller) setLoading(false);
    }
  }, []);

  const handleMapMove = useCallback(({ zoom, bounds }) => {
    lastBounds.current = bounds;
    if (zoom < MIN_VENUE_ZOOM) {
      request.current?.abort();
      setLoading(false);
      setVenues([]);
      setStale(false);
      setError(false);
    } else if (!cache.current) {
      load(bounds);
    } else if (bboxContains(cache.current.bbox, bounds)) {
      setVenues(cache.current.venues);
      setStale(false);
    } else {
      setStale(true);
    }
  }, [load]);

  const reload = useCallback(() => {
    if (lastBounds.current) load(lastBounds.current);
  }, [load]);

  // Forget the cached area so the next map move loads a fresh one.
  const reset = useCallback(() => {
    cache.current = null;
    setStale(false);
    setError(false);
  }, []);

  return { venues, loading, error, stale, handleMapMove, reload, reset };
}
