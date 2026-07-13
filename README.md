# What Should I Eat?

A small web app that helps you decide what to eat. It gives you 3 meal choices at a time, tuned to your location, the current weather, restaurant reviews, and the taste preferences it learns from what you pick.

**Live demo:** https://whatshouldieatfortoday.netlify.app

> Note: the live demo shows simulated sample reviews rather than real Google Maps data, since the Google Places API key is intentionally kept out of the public GitHub repo for security. See "Running locally" below to use it with real data.

## Features

- **Live location & weather** — uses your browser's geolocation (or a manual city search) plus [Open-Meteo](https://open-meteo.com/) to know whether it's hot, cold, rainy, or snowy right now.
- **Meal-type aware** — breakfast, lunch, dinner, or snack, auto-detected from the time of day or picked manually.
- **Real nearby restaurants & reviews** — when a Google API key is configured, looks up a real nearby restaurant per cuisine via the Google Places API (New), showing its real rating, address, and reviews, plus a "common feedback" summary pulled from the negative reviews (without hiding the positive ones).
- **Learns your taste** — every meal you pick nudges a taste profile (stored in `localStorage`), so future recommendations lean toward cuisines and flavors you tend to choose.
- **3 choices, pick one** — presents three options at a time instead of a single recommendation.

## Tech stack

Plain HTML/CSS/JavaScript, no build step or framework. Data sources:
- [Open-Meteo](https://open-meteo.com/) for weather and geocoding (no API key required)
- [Google Places API (New)](https://developers.google.com/maps/documentation/places/web-service/overview) for real restaurant data and reviews (requires your own API key)

## Running locally

```bash
git clone https://github.com/TracyWang0904/what_should_i_eat.git
cd what_should_i_eat
cp config.example.js config.js
```

Then open `config.js` and add your own Google Places API key:

```js
const GOOGLE_PLACES_API_KEY = "YOUR_GOOGLE_PLACES_API_KEY_HERE";
```

Start a local server (needed for geolocation to work):

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser.

`config.js` is gitignored, so your key stays local and never gets committed.
