// Upcoming events from Wikidata's public query service (free, no key).
// It knows notable events (festivals, championship games, big concerts) but
// not every show in town: expect 0 to 10 results for a typical city.

const WIKIDATA_ENDPOINT = "https://query.wikidata.org/sparql";
const LOOKAHEAD_MS = 365 * 24 * 60 * 60 * 1000;

// Parse "Point(lon lat)" → { lat, lon }
function parsePointWkt(s) {
  const m = /^Point\(\s*([-\d.]+)\s+([-\d.]+)\s*\)$/i.exec(s || "");
  if (!m) return null;
  return { lat: parseFloat(m[2]), lon: parseFloat(m[1]) };
}

function buildQuery({ lat, lon }, radiusKm) {
  const until = new Date(Date.now() + LOOKAHEAD_MS).toISOString().slice(0, 19);
  return `
SELECT DISTINCT ?event ?eventLabel ?startDate ?venueLabel ?coord ?article WHERE {
  ?event wdt:P31/wdt:P279* wd:Q1656682 .
  ?event wdt:P580 ?startDate .
  FILTER(?startDate >= NOW())
  FILTER(?startDate <= "${until}"^^xsd:dateTime)
  SERVICE wikibase:around {
    ?event wdt:P625 ?coord .
    bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral .
    bd:serviceParam wikibase:radius "${radiusKm}" .
  }
  OPTIONAL { ?event wdt:P276 ?venue . }
  OPTIONAL {
    ?article schema:about ?event ;
             schema:isPartOf <https://en.wikipedia.org/> .
  }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
ORDER BY ?startDate
LIMIT 30
`.trim();
}

function parseRow(b) {
  const coord = parsePointWkt(b.coord?.value);
  if (!coord) return null;
  return {
    id: b.event?.value || `${b.eventLabel?.value}-${b.startDate?.value}`,
    name: b.eventLabel?.value || "Untitled event",
    venue: b.venueLabel?.value || "",
    date: b.startDate?.value || "",
    lat: coord.lat,
    lon: coord.lon,
    url: b.article?.value || b.event?.value || null,
  };
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const cache = new Map(); // "lat,lon" → { fetched, events }

export async function fetchUpcomingEvents(place, radiusKm = 80) {
  // Rounded to about 1 km: no need to send anyone's exact address.
  const home = { lat: place.lat.toFixed(2), lon: place.lon.toFixed(2) };
  const key = `${home.lat},${home.lon}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.fetched < CACHE_TTL_MS) return cached.events;

  const query = encodeURIComponent(buildQuery(home, radiusKm));
  const res = await fetch(`${WIKIDATA_ENDPOINT}?query=${query}&format=json`, {
    headers: { Accept: "application/sparql-results+json" },
  });
  if (!res.ok) throw new Error("Events fetch failed");
  const data = await res.json();
  const events = (data.results?.bindings || []).map(parseRow).filter(Boolean);
  cache.set(key, { fetched: Date.now(), events });
  return events;
}
