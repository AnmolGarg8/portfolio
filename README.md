# Anmol Garg · Portfolio

[Live site](https://anmolgarg-portfolio.vercel.app/) · [Projects](https://anmolgarg-portfolio.vercel.app/#projects) · [Résumé (PDF)](https://anmolgarg-portfolio.vercel.app/Anmol-Garg-Resume.pdf)

I’m Anmol, a software engineer based in Noida, India. I’ve worked on drone ground control at 7rd.ai, lunar route planning and embedded sensors. This site brings together six projects you can try in the browser.

## Why the Moon?

When my team built [LightPath](https://github.com/AnmolGarg8/LightPath) for NASA Space Apps, we had to plan around moving shadows. A stretch of ground might be sunlit when a rover sets off and dark by the time it gets there. I built the Moon explorer so you can rotate the terrain and change the angle of the sunlight yourself.

Open [LightPath on the site](https://anmolgarg-portfolio.vercel.app/#lightpath) and select **Try a sample route**. At **03:00**, the shortest path takes 29 steps. At **04:00**, a shadow cuts off every route. By **07:00**, a 31-step detour opens up.

The [browser demo](site/app.js) freezes the shadow at each departure time and runs breadth-first search on a small grid. In the full planner, we include time in the search state so the rover can encounter changing light along the way.

## Other demos

| Project | What you can try |
| --- | --- |
| [AIRAVAT XDR](https://github.com/AnmolGarg8/AirawatXdr) | Adjust three risk signals and see when the suggested response changes. |
| [PulmoWarn](https://github.com/AnmolGarg8/Pulmowarn) | Compare how much of each sample’s energy falls between 100 and 300 Hz. |
| [ZeroWaste Kitchen](https://github.com/AnmolGarg8/zerowaste-kitchen) | Change the pantry inventory and inspect the JSON returned by `shopping_gap`. |
| [NoteNetra](https://github.com/AnmolGarg8/Note) | Trace a cash deposit and a withdrawal through the ESP32’s two sensor connections. |
| [SAIS](https://anmolgarg-portfolio.vercel.app/#sais) | Follow three simulated vessels over 20 minutes and compare their courses. |

These [five demos](site/demos.js) use sample inputs and run entirely in the browser.

## How the site works

I kept the [project notes and résumé link](site/index.html) in plain HTML so you can read them even if the 3D scene never loads.

The [lunar renderer](site/moon-worker.js) runs in a Web Worker. It uses WebGL 2 when available. On the CPU, it caches the projection while the Moon spins, so rotating the Moon doesn’t require recalculating the geometry for every pixel. If neither renderer can run, a static image stays in place. The [controller](site/lunar.js) pauses rendering offscreen and respects reduced-motion preferences.

## Run locally

Use Node.js 22 or later. There are no packages to install.

```sh
git clone https://github.com/AnmolGarg8/portfolio.git
cd portfolio
npm run dev
```

Open [127.0.0.1:8000](http://127.0.0.1:8000/). Serving the site over HTTP lets the browser load the worker.

- `npm test` runs the [checks](check.mjs) for local assets, anchors, JavaScript syntax, 13 departure times and the software renderer.
- `npm run build` runs those checks and copies `site/` to `dist/` for [Vercel](vercel.json).

## Credits

The Moon uses [NASA Goddard’s CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/) by Ernie Wright and [Apollo landing coordinates](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html). Lighting and terrain relief are illustrative.

[Geist](site/assets/geist-license.txt) and [Geist Mono](site/assets/geist-mono-license.txt) are distributed under the SIL Open Font License.
