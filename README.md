# NYC 3D

[Explore the live scene](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/) · [Explore Central Park](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/#central-park) · [Open the harbor view](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/#harbor) · [Visit Liberty Island](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/#liberty-island)

![Looking south over the North Meadow and Jacqueline Kennedy Onassis Reservoir to Midtown](docs/images/park-wide/000.webp)

Explore Central Park, Midtown, Lower Manhattan and Liberty Island in a single Three.js scene. Start in Lower Manhattan and scroll up to fly north through Midtown. The camera turns above Central Park and settles over the North Meadow, looking south across the reservoir. Scroll down to return to Lower Manhattan, then keep scrolling across the harbor to the Statue of Liberty.

The Views menu includes [Midtown](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/#midtown), a [park overview](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/#park-overhead), and [Bethesda Terrace](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/#bethesda-terrace). Follow the paths to the Great Lawn, Bow Bridge, Belvedere Castle and the Metropolitan Museum of Art. Change the lighting to Day, Noon or Night at any point.

![Liberty Island and Ellis Island with Lower Manhattan across New York Harbor](docs/images/travel-wide/007.webp)

## Explore

| Action | Control |
| --- | --- |
| Go north toward Central Park | Scroll up, swipe down, or press Page Up |
| Go south toward Liberty Island | Scroll down, swipe up, or press Page Down |
| Fly to a destination | Use the Central Park, Liberty Island or Manhattan button |
| Move to a point on the route | Drag the travel slider |
| Orbit | Drag or use the arrow keys |
| Pan | Shift + drag, right-drag, or use two fingers |
| Zoom | Shift + scroll, pinch, or press + / − |
| Day, Noon, Night | 1, 2, 3 |
| Reset camera or open help | R or H |

The interactive scene uses WebGL 2. Browsers without WebGL 2 can follow the same route through a sequence of renders.

## Run locally

With Node.js 22 or newer, run these commands from the repository root.

```sh
npm ci
npm start
```

Open [localhost:3000](http://127.0.0.1:3000/). The server reads the ready-to-use site from [docs](docs). Set the PORT environment variable to use a different port.

For offline use, download [Lower-Manhattan.html](docs/downloads/Lower-Manhattan.html) and open it in a browser. It includes all viewer assets. The [compressed GLB](docs/downloads/Lower-Manhattan.glb.gz) can be extracted with gzip or downloaded directly as a GLB from the live viewer.

## Rebuild and test

```sh
npm run build
npm test
```

- `npm run viewer` bundles the website and standalone HTML. The shared render assets are in `docs/images/`.
- `npm run model` exports the editable scene to `output/Lower-Manhattan.glb` and updates the compressed download. It includes twelve cameras and three lighting presets using KHR_materials_variants.
- `npm test` checks geometry, simulates the controls, tests the no-WebGL fallback in both builds and validates the exported model.

The [source](src) contains the geometry generators, preprocessed geographic data, shaders, navigation and UI. Edit `src/harbor.js` to change the camera path and `src/poses.js` to change the saved views. The fallback images are pre-rendered and must be refreshed separately if the scene or route changes. Each park sequence follows the stops in `src/north.json`, followed by the Bethesda Terrace view, repeated for Day, Noon and Night in that order. The interactive scene builds the park from `src/central.js`, `src/parkmap.js`, `src/parkland.js`, `src/parkfields.js` and `src/parkgems.js`.

To host a copy, serve the contents of `docs/` at a static web root. All asset links are relative.

## Geography and credits

The model uses meters with east along +X, up along +Y and north along −Z. The origin is 40.704° N, 74.014° W. The park uses mapped boundaries, paths, water and recreation areas. Its elevation grid has been smoothed and adjusted at the edges, lakes and playing fields. The trees are placed procedurally. Some buildings use simplified or combined footprints, and architectural details and lighting are illustrative. This model is intended for visualization.

- Building footprints from [NYC Open Data, Office of Technology and Innovation](https://data.cityofnewyork.us/d/5zhs-2jue).
- Elevations adapted from [Mapzen terrain tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), including USGS data.
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/) via [OpenFreeMap](https://openfreemap.org/) and [OpenMapTiles](https://openmaptiles.org/).
- [Statue Of Liberty](https://sketchfab.com/3d-models/statue-of-liberty-84094e8d5e724b5c882cf576ca12e44e) by Gravity Jack, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Scaled, positioned and recolored, with texture colors baked into the mesh.
- The viewer embeds the license notices for Three.js, earcut and fflate.
