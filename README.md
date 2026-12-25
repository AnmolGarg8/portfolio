# Anmol Garg | Software engineering portfolio

Serve the contents of `site/` at the root of a static host over HTTP or HTTPS. There are no external runtime dependencies, API keys, or data collection. Run `node check.mjs` at the repository root for asset, script, route and projection checks.

## Editing the site

- Edit the biography, project notes, links and awards in `index.html`. The résumé is a local PDF. Review its details before publishing.
- The eclipse intro plays once per tab when session storage is available. Direct section links and reduced motion skip it. A click, scroll, tap or key dismisses it. The footer offers replay when animation is enabled.
- The explorer in `lunar.js` supports drag, arrow keys, Shift for larger steps, Space to pause and Home to reset. Select a mission to center the view, change the light, then try the route demo.
- `moon-worker.js` projects a textured sphere with WebGL 2 or a software renderer in a worker. The static image remains available with scripts disabled, a data saver request or unsupported graphics features. The display pauses offscreen.
- `app.js` handles navigation and project dialogs. LightPath uses a small four-way breadth-first search demo on synthetic terrain with one fixed shadow per departure. The linked project uses a time-dependent solver.
- `demos.js` contains the five other interactive examples. They run locally on illustrative inputs. No incidents, patients, accounts, hardware or live vessels are connected.
- Edit layout and animation in `style.css` and `lunar.css`. Without JavaScript, project notes remain native disclosures.

## Credits

The surface texture combines LROC brightness and gradients derived from LOLA elevation using the [CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/) by NASA Goddard / Ernie Wright. [Landing coordinates](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html) identify four Apollo sites. Relief is enhanced, and lighting and orbits are illustrative. The scene does not represent current sky conditions.

Project images come from Anmol’s portfolio and PulmoWarn repository. The portrait is from his GitHub profile. NASA, Google and Samsung logos identify the named programs. Geist and Geist Mono include OFL licenses.

## Development and Vercel

Use a current Node.js installation (22 or later). No package installation is needed. Run `npm run dev` and open http://127.0.0.1:8000/ to preview the source. A direct file URL blocks the worker. Run `npm run build` to check the source and copy it into `dist/`. The Vercel configuration selects this static build and output folder. Remove conflicting dashboard overrides if the project has retained its previous build settings.
