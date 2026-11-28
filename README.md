# air-aware
HINT 320 Global Health Group Presentation Visual Demo

Air Aware helps people in the greater Kelowna area find clean indoor air spaces and free masks during wildfire smoke season. It also shows the live Air Quality Health Index (AQHI).

**Live site:** https://patrikbalazsy.github.io/air-aware/ (`qr-code.png` links here)

## Pages
- `index.html`: map of clean-air spaces and mask pickup sites, with a live AQHI overlay
- `faq.html`: rationale, in-person support, protective practices, contacts and sources

## How it works
- Plain HTML, CSS and JS. No build step and no API keys.
- The map uses [Leaflet](https://leafletjs.com) with standard OpenStreetMap tiles (no key needed).
- Air quality comes from Environment and Climate Change Canada's open API: [AQHI observations](https://api.weather.gc.ca/collections/aqhi-observations-realtime), Central Okanagan station `JAFUV`. If the API is down, the overlay shows the last cached reading.
- **Preview a smoke day** shows a simulated AQHI of 8, for demos outside fire season.
- English and French are toggled with the FR/EN button, and `?lang=fr` also works. Both languages live in the HTML as `lang="en"` / `lang="fr"` blocks.
- Visit counter: `js/counter.js` uses the free [Abacus](https://abacus.jasoncameron.dev) API, counts once per browser session and adds 110 so the first visit shows 111. If the service is down, it hides.
- Locations are in `data/locations.js`, with coordinates looked up ahead of time. To add a site, copy an entry and set `lat` and `lng`.

## Status
[![pages-build-deployment](https://github.com/patrikbalazsy/air-aware/actions/workflows/pages/pages-build-deployment/badge.svg)](https://github.com/patrikbalazsy/air-aware/actions/workflows/pages/pages-build-deployment)
