import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Circle, MapContainer, Marker, Pane, Polyline, Popup, TileLayer, ZoomControl, useMap } from "react-leaflet";
import L from "leaflet";
import { REGION } from "../data/region";
import { VENUE_TYPES } from "../data/venueTypes";
import { RADAR_MAX_NATIVE_ZOOM } from "../utils/weather.js";
import { pinIconHtml } from "./VenueIcon";

const METERS_PER_MILE = 1609.34;
const MOVE_DEBOUNCE_MS = 400;

// Leaflet redraws a marker whenever its icon object changes, so reuse them.
const iconCache = new Map();

function venueIcon({ type, custom }, { isFavorite, isOnRoute, isSelected, stop }) {
  const key = [type, custom, isFavorite, isOnRoute, isSelected, stop].join("|");
  if (!iconCache.has(key)) {
    const head = isSelected ? 38 : isFavorite ? 34 : 28;
    const height = head + 12;
    const classes = ["venue-marker", isFavorite && "is-fav", isOnRoute && "is-on-route", isSelected && "is-selected"];
    iconCache.set(key, L.divIcon({
      className: classes.filter(Boolean).join(" "),
      html:
        `<div class="pin-head" style="background:${VENUE_TYPES[type]?.color || "#666"};width:${head}px;height:${head}px">` +
        `<span class="pin-icon">${pinIconHtml(type)}</span></div>` +
        (stop ? `<div class="pin-badge stop">${stop}</div>` : custom ? `<div class="pin-badge">★</div>` : ""),
      iconSize: [head, height],
      iconAnchor: [head / 2, height],
    }));
  }
  return iconCache.get(key);
}

const homeIcon = L.divIcon({
  className: "home-marker",
  html: pinIconHtml("home", 18),
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

const pointIcon = L.divIcon({ className: "point-marker", iconSize: [18, 18], iconAnchor: [9, 9] });

const toLatLng = ([lon, lat]) => [lat, lon]; // GeoJSON is the other way around

function MapEvents({ onMove, onClick }) {
  const map = useMap();
  const callbacks = useRef({});
  callbacks.current = { onMove, onClick };

  useEffect(() => {
    let timer;
    let moving = false;
    function started() { moving = true; }
    function ended() { moving = false; reportSoon(); }
    function report() {
      if (moving) return; // halfway through a flight; the end reports too
      const b = map.getBounds();
      callbacks.current.onMove({
        zoom: map.getZoom(),
        bounds: { south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() },
      });
    }
    function reportSoon() {
      clearTimeout(timer);
      timer = setTimeout(report, MOVE_DEBOUNCE_MS);
    }
    function click(e) {
      callbacks.current.onClick({ lat: e.latlng.lat, lon: e.latlng.lng });
    }
    map.on("movestart", started);
    map.on("moveend", ended);
    map.on("click", click);
    // Leaflet does not fire moveend for the starting view, and a returning
    // visitor starts on their saved location.
    reportSoon();

    // Follow the container when the side panel opens, closes or resizes.
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: true, animate: false }));
    observer.observe(map.getContainer());
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      map.off("movestart", started);
      map.off("moveend", ended);
      map.off("click", click);
    };
  }, [map]);
  return null;
}

// `target` is { lat, lon, zoom }, or { points } to fit them all in view. It is a
// new object per request, so asking for the same place again works.
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.invalidateSize({ pan: false }); // the detail panel may have just resized the map
    if (target.points) {
      map.flyToBounds(target.points.map((p) => [p.lat, p.lon]), { padding: [60, 60], maxZoom: 16, duration: 0.8 });
    } else {
      map.flyTo([target.lat, target.lon], target.zoom, { duration: 0.8 });
    }
  }, [map, target]);
  return null;
}

// Dashed line from the selected marker to the detail panel. Keeps its own
// state so dragging the map does not re-render the whole app.
function Connector({ position, panelRef }) {
  const map = useMap();
  const [line, setLine] = useState(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    function update() {
      const from = map.latLngToContainerPoint([position.lat, position.lon]);
      const box = map.getContainer().getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      setLine({ x1: from.x, y1: from.y, x2: p.left - box.left, y2: p.top - box.top + p.height / 2 });
    }
    update();
    map.on("move zoom zoomanim resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(panel);
    return () => { map.off("move zoom zoomanim resize", update); observer.disconnect(); };
  }, [map, position.lat, position.lon, panelRef]);

  if (!line) return null;
  return createPortal(
    <svg className="connector" aria-hidden="true">
      <line {...line} />
      <circle cx={line.x1} cy={line.y1} r="5" />
      <circle cx={line.x2} cy={line.y2} r="5" />
    </svg>,
    map.getContainer()
  );
}

function ClickPrompt({ location, onAdd, onRoute, onDismiss }) {
  const markerRef = useRef(null);
  useEffect(() => { markerRef.current?.openPopup(); }, [location]);
  return (
    <Marker
      ref={markerRef}
      position={[location.lat, location.lon]}
      icon={pointIcon}
      zIndexOffset={2000}
      eventHandlers={{ popupclose: onDismiss }}
    >
      <Popup closeButton={false}>
        {/* Picking an option removes this popup mid-click. Without stopping the
            event, Leaflet would then take it for a click on the map below. */}
        <div className="click-prompt" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="btn-primary" onClick={() => onAdd(location)}>Add a venue here</button>
          <button type="button" onClick={() => onRoute(location)}>Walk to here</button>
        </div>
      </Popup>
    </Marker>
  );
}

export default function MapView({
  venues, favoriteIds, glowIds, stopNumbers, selected, detailRef, onSelect,
  home, walkingRadius, target, radarUrl,
  activeRoute, savedRoutes, highlightedRouteId,
  clicked, onMove, onClick, onAddHere, onRouteHere, onDismissClick,
}) {
  const markers = useMemo(
    () => venues.map((v) => {
      const state = {
        isFavorite: favoriteIds.has(v.id),
        isOnRoute: glowIds.has(v.id),
        isSelected: v.id === selected?.id,
        stop: stopNumbers.get(v.id),
      };
      return (
        <Marker
          key={v.id}
          position={[v.lat, v.lon]}
          icon={venueIcon(v, state)}
          title={v.name}
          alt={v.name}
          zIndexOffset={(state.isFavorite ? 1000 : 0) + (state.isOnRoute ? 500 : 0) + (state.stop ? 1500 : 0) + (state.isSelected ? 2000 : 0)}
          eventHandlers={{ click: () => onSelect(v) }}
        />
      );
    }),
    [venues, favoriteIds, glowIds, stopNumbers, selected?.id, onSelect]
  );

  return (
    <MapContainer center={home ? [home.lat, home.lon] : REGION.center} zoom={home ? 14 : REGION.zoom} maxZoom={19} className="map" zoomControl={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ZoomControl position="bottomleft" />
      <Pane name="radar" style={{ zIndex: 350 }}>
        {radarUrl && (
          <TileLayer
            key={radarUrl}
            url={radarUrl}
            opacity={0.65}
            maxNativeZoom={RADAR_MAX_NATIVE_ZOOM}
            attribution='Radar &copy; <a href="https://www.rainviewer.com/">RainViewer</a>'
          />
        )}
      </Pane>

      {home && (
        <Marker position={[home.lat, home.lon]} icon={homeIcon} title="Your searched location" alt="Your searched location">
          <Popup>{home.label}</Popup>
        </Marker>
      )}
      {home && walkingRadius && (
        <Circle
          center={[home.lat, home.lon]}
          radius={walkingRadius * METERS_PER_MILE}
          interactive={false}
          pathOptions={{ color: "#e8a020", weight: 1.5, fillOpacity: 0.06, dashArray: "4 4" }}
        />
      )}

      {savedRoutes.map((r) => (
        <Polyline
          key={r.id}
          positions={r.geometry.coordinates.map(toLatLng)}
          pathOptions={{
            color: r.color,
            weight: r.id === highlightedRouteId ? 6 : 4,
            opacity: highlightedRouteId && r.id !== highlightedRouteId ? 0.25 : 0.95,
          }}
        />
      ))}
      {activeRoute && (
        <Polyline positions={activeRoute.geometry.coordinates.map(toLatLng)} pathOptions={{ color: "#e8a020", weight: 5, opacity: 0.9 }} />
      )}
      {activeRoute && !activeRoute.stops && (
        <>
          <Marker position={[activeRoute.origin.lat, activeRoute.origin.lon]} icon={pointIcon} title="Start" alt="Start" />
          <Marker position={[activeRoute.destination.lat, activeRoute.destination.lon]} icon={pointIcon} title="Destination" alt="Destination" />
        </>
      )}

      {markers}
      {selected && <Connector position={selected} panelRef={detailRef} />}
      {clicked && <ClickPrompt location={clicked} onAdd={onAddHere} onRoute={onRouteHere} onDismiss={onDismissClick} />}
      <MapEvents onMove={onMove} onClick={onClick} />
      <FlyTo target={target} />
    </MapContainer>
  );
}
