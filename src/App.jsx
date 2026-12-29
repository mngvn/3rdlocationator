import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CloudRain, PanelLeftClose, PanelLeftOpen, Plus, RefreshCw, Share2 } from "lucide-react";
import CrawlPlanner from "./components/CrawlPlanner";
import CustomVenueModal from "./components/CustomVenueModal";
import EventBanner from "./components/EventBanner";
import Filters from "./components/Filters";
import HappyHourModal from "./components/HappyHourModal";
import LocationSearch from "./components/LocationSearch";
import MapView from "./components/MapView";
import NotesModal from "./components/NotesModal";
import RouteStartModal from "./components/RouteStartModal";
import { ActiveRoute, SavedRoutes } from "./components/Routes";
import VenueDetail from "./components/VenueDetail";
import { VenueIconSprite } from "./components/VenueIcon";
import VenueList from "./components/VenueList";
import WeatherWidget from "./components/WeatherWidget";
import { REGION } from "./data/region";
import { useClock } from "./hooks/useClock";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useEvents, useRadar, useWeather } from "./hooks/useNearby";
import { MIN_VENUE_ZOOM, useVenues } from "./hooks/useVenues";
import { bboxCenter, expandBbox, inBbox } from "./utils/bbox.js";
import { MAX_STOPS } from "./utils/crawl.js";
import { milesBetween, venuesNearLine } from "./utils/distance.js";
import { DEFAULT_FILTERS, filterVenues, hasActiveFilters } from "./utils/filterVenues.js";
import { normalizeHappyHour, parseOsmHappyHours } from "./utils/happyHours.js";
import { openStatus } from "./utils/openingHours.js";
import { findPlace } from "./utils/places.js";
import { fetchWalkingRoute } from "./utils/routing.js";
import { MAX_SHARED_VENUES, isShareHash, readShareHash, shareHash } from "./utils/share.js";

const TABS = ["Search", "Favorites", "Custom", "Routes"];
const ROUTE_COLORS = ["#4a9be8", "#2ea84a", "#e8408b", "#9560b8", "#2a9d8f", "#d04040", "#c47d10", "#7d8fe0"];
const SEARCH_ZOOM = 14;
const VENUE_ZOOM = 17;
const NONE = [];

const byName = (a, b) => a.name.localeCompare(b.name);

function uniqueById(...lists) {
  return [...new Map(lists.flat().map((v) => [v.id, v])).values()];
}

// Take a link's data out of the address bar once it no longer matches the page.
function clearShareLink() {
  if (isShareHash(location.hash)) history.replaceState(null, "", location.pathname + location.search);
}

function without(record, key) {
  const { [key]: _removed, ...rest } = record;
  return rest;
}

export default function App() {
  // Saved in this browser. The "bh_" names (and "portfolio" for favorites)
  // predate the current name; renaming them would lose people's data.
  const [favorites, setFavorites] = useLocalStorage("bh_portfolio", NONE);
  const [userVenues, setUserVenues] = useLocalStorage("bh_user_venues", NONE);
  const [happyHours, setHappyHours] = useLocalStorage("bh_happyhours", {});
  const [ratings, setRatings] = useLocalStorage("bh_ratings", {});
  const [notes, setNotes] = useLocalStorage("bh_notes", {});
  const [home, setHome] = useLocalStorage("bh_home", null);
  const [savedRoutes, setSavedRoutes] = useLocalStorage("bh_saved_routes", NONE);
  const [radarOn, setRadarOn] = useLocalStorage("bh_radar_on", false);

  const [crawl, setCrawl] = useLocalStorage("bh_crawl", NONE); // venues, in walking order

  const [tab, setTab] = useState("Search"); // one of TABS, or "Shared" once a link brought venues
  const [shared, setShared] = useState(NONE); // venues that came from a link
  const [toast, setToast] = useState(null); // { text, action?: "crawl" }
  const [panelOpen, setPanelOpen] = useState(true);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [view, setView] = useState({ zoom: home ? SEARCH_ZOOM : REGION.zoom, bounds: null });
  const [mapTarget, setMapTarget] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [clicked, setClicked] = useState(null);
  const [modal, setModal] = useState(null); // { kind, ...details }

  const [finding, setFinding] = useState(false);
  const [findError, setFindError] = useState(null);

  const [activeRoute, setActiveRoute] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState(null);
  const [pickingStartFor, setPickingStartFor] = useState(null); // destination
  const [highlightedRouteId, setHighlightedRouteId] = useState(null);

  const detailRef = useRef(null);
  const now = useClock();
  const weather = useWeather(home);
  const events = useEvents(home);
  const [hiddenEvents, setHiddenEvents] = useState(null);
  const radarFrame = useRadar(radarOn);

  const area = useVenues((found) => {
    const imported = {};
    for (const v of found) {
      const entries = parseOsmHappyHours(v.osmHappyHours);
      if (entries.length) imported[v.id] = { status: "known", entries, source: "osm", raw: v.osmHappyHours };
    }
    // What the user saved wins over what the map says.
    if (Object.keys(imported).length) setHappyHours((prev) => ({ ...imported, ...prev }));
  });

  // ── Searching ──────────────────────────────────────
  const goToPlace = useCallback(({ label, lat, lon }) => {
    area.reset();
    clearShareLink();
    setFindError(null);
    setSelectedId(null);
    setTab("Search");
    setHome({ label, lat, lon });
    setMapTarget({ lat, lon, zoom: SEARCH_ZOOM }); // venues load when the map arrives
  }, [area.reset, setHome]);

  async function goToQuery(query) {
    setFinding(true);
    setFindError(null);
    try {
      const place = await findPlace(query);
      if (place) goToPlace(place);
      else setFindError(`Couldn't find that in the ${REGION.name}. Try a street address or neighborhood.`);
    } catch {
      setFindError("Place search isn't responding. Try again in a moment.");
    } finally {
      setFinding(false);
    }
  }

  function goNearMe() {
    setFindError(null);
    if (!navigator.geolocation) return setFindError("This browser can't share your location.");
    setFinding(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setFinding(false);
        const here = { label: "Your location", lat: coords.latitude, lon: coords.longitude };
        if (inBbox(REGION.bbox, here)) goToPlace(here);
        else setFindError(`You're outside the ${REGION.name}. Search for a neighborhood instead.`);
      },
      (e) => {
        setFinding(false);
        setFindError(e.code === e.PERMISSION_DENIED
          ? "Location is blocked for this site. Allow it in your browser, or search instead."
          : "Couldn't get your location. Try again, or search instead.");
      },
      { timeout: 10_000, maximumAge: 60_000 }
    );
  }

  function handleMapMove(next) {
    setView(next);
    area.handleMapMove(next);
  }

  // ── Venues ─────────────────────────────────────────
  const selectVenue = useCallback((venue) => {
    setSelectedId(venue.id);
    setMapTarget({ lat: venue.lat, lon: venue.lon, zoom: VENUE_ZOOM });
  }, []);

  const toggleFavorite = useCallback((venue) => {
    setFavorites((prev) =>
      prev.some((v) => v.id === venue.id) ? prev.filter((v) => v.id !== venue.id) : [...prev, venue]
    );
  }, [setFavorites]);

  function addVenue(venue) {
    setUserVenues((prev) => [...prev, venue]);
    setFavorites((prev) => [...prev, venue]);
    setTab("Custom");
    selectVenue(venue);
  }

  function deleteVenue(id) {
    if (!window.confirm("Delete this venue? This can't be undone.")) return;
    setSelectedId(null);
    setUserVenues((prev) => prev.filter((v) => v.id !== id));
    setFavorites((prev) => prev.filter((v) => v.id !== id));
    for (const set of [setRatings, setNotes, setHappyHours]) set((prev) => without(prev, id));
  }

  function saveNotes(id, text) {
    setNotes((prev) => (text.trim() ? { ...prev, [id]: text.trim() } : without(prev, id)));
  }

  function saveRating(id, value) {
    setRatings((prev) => (value ? { ...prev, [id]: value } : without(prev, id)));
  }

  const favoriteIds = useMemo(() => new Set(favorites.map((v) => v.id)), [favorites]);

  // Everything in the loaded area, with the user's own venues mixed in.
  const nearby = useMemo(() => {
    const mine = view.bounds ? userVenues.filter((v) => inBbox(view.bounds, v)) : NONE;
    return uniqueById(area.venues, mine);
  }, [area.venues, userVenues, view.bounds]);

  const sortedNearby = useMemo(() => {
    const matches = filterVenues(nearby, filters, { happyHours, home, now });
    if (!home) return matches.sort(byName);
    const miles = new Map(matches.map((v) => [v.id, milesBetween(home, v)]));
    return matches.sort((a, b) => miles.get(a.id) - miles.get(b.id));
  }, [nearby, filters, happyHours, home, now]);

  const sortedFavorites = useMemo(
    () => filterVenues(favorites, filters, { happyHours, home, now })
      .sort((a, b) => (ratings[b.id] || 0) - (ratings[a.id] || 0) || byName(a, b)),
    [favorites, filters, happyHours, home, now, ratings]
  );

  const sortedUserVenues = useMemo(() => [...userVenues].sort(byName), [userVenues]);

  const selected = useMemo(
    () => (selectedId
      // Later lists win: loaded map data is fresher than a saved or shared copy.
      ? uniqueById(shared, crawl, activeRoute?.stops || NONE, favorites, userVenues, nearby).find((v) => v.id === selectedId)
      : null),
    [selectedId, shared, crawl, activeRoute, favorites, userVenues, nearby]
  );

  // ── Routes ─────────────────────────────────────────
  const routeCandidates = useMemo(() => uniqueById(area.venues, userVenues), [area.venues, userVenues]);

  const coloredRoutes = useMemo(
    () => (tab === "Routes" ? savedRoutes.map((r, i) => ({ ...r, color: ROUTE_COLORS[i % ROUTE_COLORS.length] })) : NONE),
    [tab, savedRoutes]
  );

  const venuesByRoute = useMemo(
    () => new Map(coloredRoutes.map((r) => [r.id, venuesNearLine(r.geometry.coordinates, routeCandidates)])),
    [coloredRoutes, routeCandidates]
  );

  const venuesOnActiveRoute = useMemo(
    () => (activeRoute ? venuesNearLine(activeRoute.geometry.coordinates, routeCandidates) : NONE),
    [activeRoute, routeCandidates]
  );

  const stops = activeRoute?.stops || (activeRoute || tab !== "Routes" ? NONE : crawl);
  const stopNumbers = useMemo(() => new Map(stops.map((v, i) => [v.id, i + 1])), [stops]);

  const routeVenues = useMemo(
    () => uniqueById(stops, venuesOnActiveRoute, ...venuesByRoute.values()),
    [stops, venuesOnActiveRoute, venuesByRoute]
  );

  // Pointing at one route narrows the glow to the venues along it.
  const glowIds = useMemo(
    () => new Set((venuesByRoute.get(highlightedRouteId) || routeVenues).map((v) => v.id)),
    [highlightedRouteId, venuesByRoute, routeVenues]
  );

  function showRoute({ geometry }) {
    setMapTarget({ points: geometry.coordinates.map(([lon, lat]) => ({ lat, lon })) });
  }

  async function planRoute(points, extra) {
    setModal(null);
    setPickingStartFor(null);
    setPanelOpen(true);
    setSelectedId(null);
    setActiveRoute(null);
    setRouteError(null);
    setRouteLoading(true);
    try {
      const found = await fetchWalkingRoute(points);
      if (found) {
        const route = { origin: points[0], destination: points.at(-1), ...extra, ...found };
        setActiveRoute(route);
        showRoute(route);
      } else {
        setRouteError("There's no walkable route between those points.");
      }
    } catch {
      setRouteError("The route service isn't responding. Try again in a moment.");
    } finally {
      setRouteLoading(false);
    }
  }

  function clearRoute() {
    clearShareLink();
    setActiveRoute(null);
    setRouteError(null);
  }

  function saveRoute() {
    const id = `route_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setSavedRoutes((prev) => [{ id, savedAt: Date.now(), ...activeRoute }, ...prev]);
    clearRoute();
    setTab("Routes");
  }

  // ── Crawl ──────────────────────────────────────────
  function openCrawl() {
    setSelectedId(null);
    setPanelOpen(true);
    setTab("Routes");
    if (crawl.length) setMapTarget({ points: crawl });
  }

  function toggleCrawl(venue) {
    if (crawl.some((v) => v.id === venue.id)) {
      setCrawl(crawl.filter((v) => v.id !== venue.id));
      setToast({ text: "Removed from your crawl" });
    } else if (crawl.length >= MAX_STOPS) {
      setToast({ text: `A crawl can have up to ${MAX_STOPS} stops`, action: "crawl" });
    } else {
      const next = [...crawl, venue];
      setCrawl(next);
      setToast({ text: next.length === 1 ? "Added. Pick another stop next" : `Added. ${next.length} stops so far`, action: "crawl" });
    }
  }

  // ── Sharing ────────────────────────────────────────
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(id);
  }, [toast]);

  async function share(title, data, note = "") {
    let url = location.href.split("#")[0];
    try {
      url += await shareHash(data);
    } catch {
      return setToast({ text: "This browser is too old to make share links" });
    }
    // Phones get the system share sheet; elsewhere a copied link is quicker.
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (e) {
        if (e.name === "AbortError") return; // closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setToast({ text: `Link copied${note}` });
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  const shareVenue = (venue) => share(venue.name, { kind: "venue", venue });
  const shareRoute = (route) =>
    share(route.stops ? `Bar crawl: ${route.stops.map((v) => v.name).join(", ")}` : "Walking route", { kind: "route", route }, route.stops ? "" : ". It shows where the walk starts");
  function shareFavorites() {
    if (sortedFavorites.length > MAX_SHARED_VENUES) {
      return setToast({ text: `A link holds up to ${MAX_SHARED_VENUES} venues. Filter the list first` });
    }
    share("Places to go", { kind: "list", venues: sortedFavorites });
  }

  // Open whatever a link holds, on arrival and when one is pasted later.
  useEffect(() => {
    let cancelled = false;
    async function open() {
      if (!isShareHash(location.hash)) return;
      const data = await readShareHash(location.hash);
      if (cancelled) return;
      if (!data) {
        clearShareLink();
        setToast({ text: "That link is damaged or incomplete" });
        return;
      }
      area.reset();
      setPanelOpen(true);
      setSelectedId(null);
      setFilters(DEFAULT_FILTERS);
      if (data.kind === "venue") {
        setShared([data.venue]);
        setTab("Search");
        selectVenue(data.venue);
      } else if (data.kind === "list") {
        setShared(data.venues);
        setTab("Shared");
        setMapTarget({ points: data.venues });
      } else {
        setRouteError(null);
        setActiveRoute(data.route);
        setTab("Routes");
        showRoute(data.route);
      }
    }
    open();
    window.addEventListener("hashchange", open);
    return () => { cancelled = true; window.removeEventListener("hashchange", open); };
  }, [area.reset, selectVenue]);

  function saveShared() {
    setFavorites((prev) => uniqueById(shared, prev));
    clearShareLink();
    setShared(NONE);
    setTab("Favorites");
    setToast({ text: `Saved ${shared.length} venue${shared.length !== 1 ? "s" : ""} to your favorites` });
  }

  // ── Map contents ───────────────────────────────────
  // Only what the current tab is about. Zoomed in, markers outside the view
  // are dropped to keep the map fast, except favorites.
  const mapVenues = useMemo(() => {
    if (tab === "Favorites") return sortedFavorites;
    if (tab === "Custom") return userVenues;
    if (tab === "Shared") return shared;
    if (tab === "Routes") return routeVenues;
    const box = view.zoom >= 15 && view.bounds ? expandBbox(view.bounds, 1.1) : null;
    return uniqueById(box ? sortedNearby.filter((v) => inBbox(box, v)) : sortedNearby, sortedFavorites, stops);
  }, [tab, sortedNearby, sortedFavorites, userVenues, shared, routeVenues, stops, view]);

  const tooFarOut = view.zoom < MIN_VENUE_ZOOM;
  const unknownHours = useMemo(
    () => (filters.openNow
      ? filterVenues(nearby, { ...filters, openNow: false }, { happyHours, home, now }).filter((v) => !openStatus(v.openingHours, now)).length
      : 0),
    [nearby, filters, happyHours, home, now]
  );

  const tabCounts = { Favorites: favorites.length, Custom: userVenues.length, Routes: savedRoutes.length };
  const clearFilters = () => setFilters(DEFAULT_FILTERS);
  const listProps = {
    selectedId, favoriteIds, happyHours, ratings, notes, home, now,
    onSelect: selectVenue, onToggleFavorite: toggleFavorite,
  };

  function mapStatus() {
    if (pickingStartFor) {
      return <>Tap the map to set your starting point <button type="button" onClick={() => setPickingStartFor(null)}>Cancel</button></>;
    }
    if (area.loading) return <><span className="spinner" /> Loading venues…</>;
    if (tab !== "Search") return null;
    if (tooFarOut) return home ? "Zoom in to see venues" : null;
    if (area.error) return <>Couldn't load venues <button type="button" onClick={area.reload}>Try again</button></>;
    if (area.stale) return <button type="button" className="btn-primary" onClick={area.reload}><RefreshCw size={14} /> Search this area</button>;
    return null;
  }
  const status = mapStatus();

  function searchTab() {
    if (!nearby.length) {
      const starting = home && !view.bounds; // the map has not reported in yet
      if (area.loading || starting) return <p className="empty">Loading venues…</p>;
      if (area.error) {
        return (
          <div className="empty">
            <p>Couldn't load venues for this area.</p>
            <button type="button" onClick={area.reload}>Try again</button>
          </div>
        );
      }
      if (tooFarOut) {
        return (
          <div className="empty">
            <h2>Where to?</h2>
            <p>Pick a neighborhood, search an address, or use your location.</p>
            <div className="pills">
              {REGION.neighborhoods.map((n) => (
                <button key={n.name} type="button" className="pill" onClick={() => goToPlace({ label: n.name, ...n })}>{n.name}</button>
              ))}
            </div>
          </div>
        );
      }
      return <p className="empty">Nothing is mapped here yet. You can add a venue yourself.</p>;
    }
    return (
      <>
        <Filters venues={nearby} filters={filters} onChange={setFilters} hasHome={!!home} />
        {sortedNearby.length > 0 ? (
          <>
            <p className="result-count">
              {sortedNearby.length} venue{sortedNearby.length !== 1 ? "s" : ""}
              {filters.openNow && ` open now. ${unknownHours} more have no hours we can read`}
            </p>
            <VenueList venues={sortedNearby} {...listProps} />
          </>
        ) : <NoMatches onClear={clearFilters} />}
      </>
    );
  }

  function favoritesTab() {
    if (!favorites.length) return <p className="empty">No favorites yet. Tap the heart on a venue to keep it here.</p>;
    return (
      <>
        <Filters venues={favorites} filters={filters} onChange={setFilters} hasHome={!!home} />
        {sortedFavorites.length > 0 && (
          <div className="list-head">
            <p className="result-count">
              {hasActiveFilters(filters) ? `${sortedFavorites.length} of ${favorites.length}` : favorites.length} favorite{favorites.length !== 1 && "s"}
            </p>
            <button type="button" className="btn-quiet" onClick={shareFavorites}><Share2 size={14} /> Share list</button>
          </div>
        )}
        {sortedFavorites.length > 0
          ? <VenueList venues={sortedFavorites} {...listProps} />
          : <NoMatches onClear={clearFilters} />}
      </>
    );
  }

  function customTab() {
    if (!userVenues.length) return <p className="empty">Know a place that's missing? Tap the map where it is, or use Add venue.</p>;
    return <VenueList venues={sortedUserVenues} {...listProps} />;
  }

  function sharedTab() {
    return (
      <>
        <div className="list-head">
          <h2>Shared with you</h2>
          <button type="button" className="btn-primary" onClick={saveShared}>{shared.length > 1 ? "Save all" : "Save"}</button>
        </div>
        <VenueList venues={shared} {...listProps} />
      </>
    );
  }

  function routesTab() {
    if (!savedRoutes.length) {
      return !crawl.length && !activeRoute && (
        <div className="empty">
          <h2>Plan a crawl</h2>
          <p>Open a venue and choose "Add to crawl". With two or more stops you get a walking route to share. You can also tap the map and choose "Walk to here".</p>
        </div>
      );
    }
    return (
      <SavedRoutes
        routes={coloredRoutes}
        venuesByRoute={venuesByRoute}
        highlightedId={highlightedRouteId}
        onHighlight={setHighlightedRouteId}
        onShow={showRoute}
        onSelectVenue={selectVenue}
        onShare={shareRoute}
        onDelete={(id) => setSavedRoutes((prev) => prev.filter((r) => r.id !== id))}
      />
    );
  }

  const tabContent = { Search: searchTab, Favorites: favoritesTab, Custom: customTab, Shared: sharedTab, Routes: routesTab };

  return (
    <div className={`app ${panelOpen ? "" : "panel-closed"} ${selected ? "has-detail" : ""}`}>
      <VenueIconSprite />

      <header className="masthead">
        <h1>3rdlocationator <small>{REGION.name}</small></h1>
        <LocationSearch onPlace={goToPlace} onQuery={goToQuery} onNearMe={goNearMe} busy={finding} />
        {findError && <p className="error" role="alert">{findError}</p>}
      </header>

      <aside className="panel" aria-label="Venues">
        <nav className="tabs" aria-label="Lists">
          {(shared.length ? [...TABS, "Shared"] : TABS).map((t) => (
            <button
              key={t}
              type="button"
              aria-current={tab === t ? "page" : undefined}
              onClick={() => { setTab(t); setPanelOpen(true); }}
            >
              {t}{tabCounts[t] > 0 && <small>{tabCounts[t]}</small>}
            </button>
          ))}
        </nav>
        <div className="panel-body">
          {(activeRoute || routeLoading || routeError) && (
            <ActiveRoute
              route={activeRoute}
              loading={routeLoading}
              error={routeError}
              venues={venuesOnActiveRoute.filter((v) => !stopNumbers.has(v.id))}
              onSelectVenue={selectVenue}
              onSave={saveRoute}
              onShare={shareRoute}
              onClear={clearRoute}
            />
          )}
          {tab === "Routes" && crawl.length > 0 && activeRoute?.stops !== crawl && (
            <CrawlPlanner
              stops={crawl}
              now={now}
              busy={routeLoading}
              onChange={setCrawl}
              onSelect={selectVenue}
              onMap={() => planRoute(crawl, { stops: crawl })}
            />
          )}
          {tabContent[tab]()}
        </div>
      </aside>

      <main className="map-area">
        {events.length > 0 && hiddenEvents !== events && (
          <EventBanner events={events} onClose={() => setHiddenEvents(events)} />
        )}
        <div className="map-wrap">
          <MapView
            venues={mapVenues}
            favoriteIds={favoriteIds}
            glowIds={glowIds}
            stopNumbers={stopNumbers}
            selected={selected}
            detailRef={detailRef}
            onSelect={selectVenue}
            home={home}
            walkingRadius={filters.walkingOnly ? filters.maxMiles : null}
            target={mapTarget}
            radarUrl={radarFrame?.url}
            activeRoute={activeRoute}
            savedRoutes={coloredRoutes}
            highlightedRouteId={highlightedRouteId}
            clicked={clicked}
            onMove={handleMapMove}
            onClick={(point) => (pickingStartFor ? planRoute([point, pickingStartFor]) : setClicked(point))}
            onAddHere={(point) => { setClicked(null); setModal({ kind: "add", spot: { ...point, clicked: true } }); }}
            onRouteHere={(point) => { setClicked(null); setModal({ kind: "route", destination: point }); }}
            onDismissClick={() => setClicked(null)}
          />

          <button
            type="button"
            className="map-chip panel-toggle"
            onClick={() => setPanelOpen(!panelOpen)}
            aria-expanded={panelOpen}
            aria-label={panelOpen ? "Hide list" : "Show list"}
          >{panelOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}</button>

          <div className="map-status" role="status">{status && <div className="map-chip">{status}</div>}</div>

          <div className="map-tools">
            <WeatherWidget weather={weather} />
            <button type="button" className={`map-chip ${radarOn ? "active" : ""}`} aria-pressed={radarOn} onClick={() => setRadarOn(!radarOn)}>
              <CloudRain size={16} /> Radar
            </button>
          </div>

          <button
            type="button"
            className="btn-primary add-venue"
            onClick={() => setModal({ kind: "add", spot: tooFarOut || !view.bounds ? home : bboxCenter(view.bounds) })}
          ><Plus size={18} /> Add venue</button>
        </div>
      </main>

      {selected && (
        <VenueDetail
          key={selected.id}
          ref={detailRef}
          venue={selected}
          isFavorite={favoriteIds.has(selected.id)}
          happyHour={normalizeHappyHour(happyHours[selected.id])}
          rating={ratings[selected.id] || 0}
          notes={notes[selected.id]}
          home={home}
          now={now}
          inCrawl={crawl.some((v) => v.id === selected.id)}
          onToggleCrawl={toggleCrawl}
          onShare={shareVenue}
          onToggleFavorite={toggleFavorite}
          onEditHappyHour={(venue) => setModal({ kind: "happyHour", venue })}
          onEditNotes={(venue) => setModal({ kind: "notes", venue })}
          onSetRating={saveRating}
          onDelete={userVenues.some((v) => v.id === selected.id) ? deleteVenue : null}
          onClose={() => { setSelectedId(null); if (tab === "Search") clearShareLink(); }}
        />
      )}

      <div className="toast" role="status">
        {toast && (
          <div className="map-chip">
            {toast.text}
            {toast.action === "crawl" && <button type="button" onClick={() => { setToast(null); openCrawl(); }}>View crawl</button>}
          </div>
        )}
      </div>

      {modal?.kind === "happyHour" && (
        <HappyHourModal
          venue={modal.venue}
          existing={normalizeHappyHour(happyHours[modal.venue.id])}
          onSave={(value) => setHappyHours((prev) => ({ ...prev, [modal.venue.id]: value }))}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.kind === "notes" && (
        <NotesModal
          venue={modal.venue}
          existing={notes[modal.venue.id] || ""}
          onSave={(text) => saveNotes(modal.venue.id, text)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.kind === "add" && (
        <CustomVenueModal spot={modal.spot} onSave={addVenue} onClose={() => setModal(null)} />
      )}
      {modal?.kind === "route" && (
        <RouteStartModal
          home={home}
          onStartFromHome={() => planRoute([home, modal.destination])}
          onPickOnMap={() => { setPickingStartFor(modal.destination); setModal(null); }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

function NoMatches({ onClear }) {
  return (
    <div className="empty">
      <p>No venues match your filters.</p>
      <button type="button" onClick={onClear}>Clear filters</button>
    </div>
  );
}
