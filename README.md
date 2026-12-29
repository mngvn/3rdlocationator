# 3rdlocationator

Find somewhere to go that isn't home or work. Search a city or address and see
the bars, cafes, restaurants, theatres and other venues around it on a map.

## What it does

- **Search** any place and browse nearby venues, filtered by type, name, walking distance or happy hour.
- **Happy hours** are imported from OpenStreetMap where they exist, and you can add your own.
- **Favorites** hold your ratings and notes.
- **Custom venues** let you add places the map is missing.
- **Walking routes** show which venues are along the way.
- **Weather, rain radar and upcoming events** for the area you searched.

Everything you save stays in your own browser. There is no account and no server.

## Run it

```
npm install
npm run dev       # http://localhost:5173/3rdlocationator/
npm test
npm run build
npm run deploy    # publishes dist/ to GitHub Pages; build first
```

## Where the data comes from

All of these are free, need no key, and have fair-use limits. A busy public
site would need its own hosting or a paid plan for several of them.

| Service | Used for |
| --- | --- |
| [OpenStreetMap tiles](https://operations.osmfoundation.org/policies/tiles/) | Map background |
| [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) | Venues |
| [Photon](https://github.com/komoot/photon) | Search suggestions |
| [Nominatim](https://operations.osmfoundation.org/policies/nominatim/) | Looking up a submitted address. Its policy forbids autocomplete and allows one request per second at most. |
| [FOSSGIS OSRM](https://routing.openstreetmap.de/about.html) | Walking routes |
| [Open-Meteo](https://open-meteo.com/) | Weather |
| [RainViewer](https://www.rainviewer.com/api.html) | Rain radar |
| [Wikidata](https://query.wikidata.org/) | Events |

Built with React, Vite and Leaflet.
