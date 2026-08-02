# Skyline — Weather Forecast App

A React weather app that fetches live conditions and a 5-day forecast from the [Open-Meteo](https://open-meteo.com/) API — no API key or signup required. Built with `useEffect` for data fetching, `useState` for state, and includes error handling for bad city names and network failures.

## Requirements

- [Node.js](https://nodejs.org) v18+ and npm

## Run it locally

```bash
npm install
npm start
```

Opens at `http://localhost:3000`. Type a city name and hit **Search**.

## How the requirements are met

- **React** — the whole app is a single functional component (`src/App.js`).
- **useEffect for fetching** — one effect re-runs `fetchWeather` whenever the searched city changes (including on first load, to show a default city right away); a second effect swaps the page's background gradient to match the live weather condition.
- **Current conditions + forecast** — shows live temperature, condition, wind speed, and today's high/low, plus a 5-day forecast strip with daily highs/lows and icons.
- **Error handling** — three distinct cases are handled: an unrecognized city name (from the geocoding step), a failed network/API request (via try/catch), and a disabled search button while a request is in flight so you can't double-submit.
- **Styling** — plain CSS (in `public/index.html`, so it isn't run through Create React App's PostCSS pipeline, which avoids the `postcss-normalize` dependency issue some setups hit). The background gradient and weather icon animation both change based on live conditions.

## Features

- **Autocomplete dropdown** — type 2+ characters and a debounced lookup shows matching places; click one to jump straight to its forecast without re-typing the full name.
- **Weather-driven background** — the page background gets noticeably lighter for sun/snow and noticeably darker for heavy rain/storms, with text color automatically flipping between light and dark ink so it stays readable either way.
- **Clickable forecast preview** — click any of the 5 forecast day cards to preview that day's sky background (matching its emoji/condition); click it again (or it resets on a new search) to return to the live current-conditions background.
- **Live animated background** — instead of a flat color, the background actually shows the weather: a glowing pulsing sun for clear days, a moon and twinkling stars at night, drifting cloud shapes, falling rain (heavier/faster for heavy rain and storms), falling snow, rolling fog bands, and occasional lightning flashes during storms.

## How the API is used

1. **Geocoding** — `GET https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1` turns a city name into latitude/longitude.
2. **Forecast** — `GET https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto` returns current conditions and daily forecast data.

No API key is needed for either endpoint, so there's nothing to configure — it works right after `npm install`.
