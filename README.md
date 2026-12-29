# 3rdlocationator

Find somewhere to go in the Twin Cities that isn't home or work: the bars,
cafes, restaurants, theatres and other venues around Minneapolis and St. Paul,
on a map.

## What it does

- **Near me**, a neighborhood, or any address in the metro.
- **Open now**, from OpenStreetMap opening hours. Venues without readable hours are left out rather than guessed at.
- **Bar crawls**: collect up to 8 stops, put them in the shortest order, and get one walking route.
- **Share links** for a venue, your favorites or a crawl.
- **Happy hours** are imported from OpenStreetMap where they exist, and you can add your own.
- **Favorites** with ratings and notes, and **custom venues** the map is missing.
- **Weather, rain radar and upcoming events.**

Everything you save stays in your own browser. There is no account and no
server. A share link carries its data inside the link itself, and never
includes your ratings or notes. A shared walk does show where it starts.

To point the app at another city, edit `src/data/region.js`.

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
