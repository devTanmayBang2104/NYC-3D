# NYC 3D

[Explore the live scene](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/) · [Open the harbor view](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/#harbor) · [Visit Liberty Island](https://lower-manhattan-harbor-3d.leisurelybread16.chatgpt.site/#liberty-island)

![Liberty Island and Ellis Island with Lower Manhattan across New York Harbor](docs/images/travel-wide/007.webp)

Scroll from Lower Manhattan across New York Harbor to the Statue of Liberty in one Three.js scene. The route passes Ellis Island and continues to a close-up of the statue. Change the lighting to Day, Noon or Night at any point.

## Explore

| Action | Control |
| --- | --- |
| Travel to Liberty Island | Scroll down, swipe up, or press Page Down |
| Return to Manhattan | Scroll up, swipe down, or press Page Up |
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
- `npm run model` exports the editable scene to `output/Lower-Manhattan.glb` and updates the compressed download. It includes eight cameras and three lighting presets using KHR_materials_variants.
- `npm test` checks geometry, simulates the controls, tests the no-WebGL fallback in both builds and validates the exported model.

The [source](src) contains the geometry generators, preprocessed geographic data, shaders, navigation and UI. Edit `src/harbor.js` to change the camera path and `src/poses.js` to change the saved views. The fallback images are pre-rendered and must be refreshed separately if the scene or route changes.

To host a copy, serve the contents of `docs/` at a static web root. All asset links are relative.

## Geography and credits

The model uses meters with east along +X, up along +Y and north along −Z. The origin is 40.704° N, 74.014° W. Buildings, foliage, visitors and lighting include illustrative details. This model is intended for visualization.

- Building footprints from [NYC Open Data, Office of Technology and Innovation](https://data.cityofnewyork.us/d/5zhs-2jue).
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/) via [OpenFreeMap](https://openfreemap.org/) and [OpenMapTiles](https://openmaptiles.org/).
- [Statue Of Liberty](https://sketchfab.com/3d-models/statue-of-liberty-84094e8d5e724b5c882cf576ca12e44e) by Gravity Jack, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Scaled, positioned and recolored, with texture colors baked into the mesh.
- The viewer embeds the license notices for Three.js, earcut and fflate.
