# Aurora — Chase the northern lights.

A pocket northern-lights lab in one HTML file: pick where you're standing, dial the Kp index, and watch animated auroral curtains dance over fjords, lakes and pine forest — with a visibility estimate, the auroral oval's edge, a camera starting point, and PNG export.

**Live demo:** https://openx-mo.vercel.app/aurora/

![Aurora](screenshot.png)

## What it does

- **Animated curtains** — layered rays with altitude colour bands (green oxygen ~100–240 km, purple nitrogen at the lower edge, red oxygen in strong storms), seeded stars, a Milky Way wash, moon phase, terrain per place, and a lake reflection.
- **Eight places** — Tromsø, Reykjavík and Fairbanks free; Abisko, Rovaniemi, Yellowknife, Churchill and Queenstown (southern lights) with MGL Pro. Each place carries its geographic and magnetic latitude — the oval follows the magnetic one.
- **A small honest model** — the auroral oval slides equatorward as Kp rises; visibility falls off with distance from the oval (slower on the poleward side), scaled by a simplified solar-wind coupling term (speed + southward IMF Bz, after Newell's coupling idea) and moonlight.
- **Solar-wind controls (Pro)** — speed, density and Bz. Southward Bz opens the door; watch the coupling number and the sky respond.
- **Presets** — Quiet arc and Active curtains free; Geomagnetic storm and Corona overhead (rays converging above you) with Pro.
- **Substorm burst** — one tap (or tap the sky) and the curtains flare, then settle.
- **Camera starting point** — aperture / shutter / ISO suggested from the simulated brightness.
- **Keep the sky** — PNG 1024 free; PNG 2048, share links and JSON save/load with Pro.
- EN / 繁體中文， white / silver / black themes, fullscreen stage with a ☰ drawer, reduced-motion respected.

Aurora is a **learning simulation, not a forecast**. The numbers are simplified estimates. For a real trip, check an official space-weather forecast and local cloud cover.

## Run it

Open `index.html` in any modern browser. No build step, no dependencies, works offline after the fonts load (and falls back gracefully without them).

## Free / Pro

Free: 3 places, Kp dial, substorm, moonlight, Quiet + Active presets, PNG 1024.
MGL Pro (one key unlocks Pro in every Mountain Grey Lab tool): all 8 places, solar-wind controls, storm + corona presets, PNG 2048, share links, JSON.

## Support

These open-source Mountain Grey Lab projects are built in the open and free to use.
If one of them saved you time or made you smile, you can support the next build:

**[Buy Me a Coffee — @whynotartmoney](https://buymeacoffee.com/whynotartmoney)**

Support is optional and never gates any feature — every project stays MIT-licensed and fully offline.

## License

MIT — see [LICENSE](LICENSE).
