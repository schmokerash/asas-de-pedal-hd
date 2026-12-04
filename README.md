# Asas de Pedal HD — Wings over Brasil, 1926

The HD edition of the Pedal Power Games cadence-sensor flying game: the same cities, campaign, Story mode,
music and sensor support as the original, on a modern renderer.

## What's new in HD

- three.js r187 (was r128), physically based materials and ACES tone mapping
- A real atmosphere: the sky, haze and image-based lighting change with day, dawn, dusk, night and storm
- Shadows from the sun (or moon) on the ground, buildings and trees
- Reflective, rippling water on coasts, lagoons and rivers (Manaus keeps its two-coloured meeting of the waters)
- Soft sprite clouds, glowing city windows at night, bloom on the sun, water and gold rings
- A new, detailed Libélula biplane (and O Corvo's glider) with a rippling scarf
- Hero landmarks: the Sugarloaf and Urca with the cable car, and Corcovado with the Christ statue in its 1926 scaffolding
- Settings → Graphics: **HD** (everything) or **Fast** (no shadows, reflections or bloom)

## Files

- `game.html` — the whole game (also runs on its own in Chrome, using Web Bluetooth; loads three.js from a CDN)
- `three-entry.js` — bundles three.js and its add-ons for the app, so it works offline
- `ble-shim.js` — routes the game's Bluetooth calls to the native Android Bluetooth LE plugin
- `build-web.js` — builds `www/` with the shim, three.js and the fonts bundled for offline play
- `patch-android.js` — landscape lock, Bluetooth permissions, fullscreen, screen always on, fixed signing key
- `debug.keystore` — signs every build with the same key so updates install over the old app
- `.github/workflows/build-apk.yml` — builds the APK on every push

The app ID is `com.pedalpower.asasdepedalhd`, so it installs alongside the original Asas de Pedal.

## Getting the APK

Push a change (or run the workflow from the Actions tab), open the finished run, and download
`asas-de-pedal-hd-debug-apk` from its Artifacts.

## Updating the game

Replace `game.html` with the new version and push. If the game's font links or its THREE-LOADER block ever change,
update the matching lines in `build-web.js` (the build stops with a clear message if they don't match).
