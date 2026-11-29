# Crimson Movies

A responsive movie and TV discovery site inspired by the supplied black-and-red streaming dashboard reference.

## Features

- TMDB-powered movie and TV catalogues, search, trending titles, ratings, posters and backdrops.
- Movie and TV detail pages, including season and episode browsing.
- VidNest embed playback using the documented URL patterns:
  - Movie: `https://vidnest.fun/movie/TMDB_ID`
  - TV: `https://vidnest.fun/tv/TMDB_ID/SEASON/EPISODE`
- Continue Watching dashboard, watch history and My List.
- Local progress storage, watchlist, and export/clear controls.
- Responsive layout for desktop, tablet and mobile.

## Run locally

1. Extract the ZIP.
2. Open the `crimson-movies` folder in VS Code.
3. Start a local server (VS Code Live Server is fine).
4. Open `index.html` through the local server. Do not open it as a `file://` URL.
5. Open **Settings** and add your TMDB API Read Access Token.

## TMDB setup

Create a TMDB account and request API access from https://www.themoviedb.org/settings/api.
Copy the **API Read Access Token** (Bearer token), not just the short API key, into Settings. The token is stored in this browser's local storage.

For a public deployment, do not commit a private token to source control. A production app should proxy TMDB requests through a backend to keep credentials private and apply rate limiting.

## How Continue Watching works

The player page has a progress slider because a third-party iframe does not expose its internal playback time to this website. Adjust the slider to save progress. It is stored in local storage and appears on the homepage under Continue Watching. Mark as watched to set progress to 100%.

This first version does not automatically read the current timestamp from VidNest. That requires a playback provider API or an authorized player integration that exposes playback events. Progress is stored per movie or per TV episode on this browser only; it does not sync across devices.

## Playback and rights

This project creates embed URLs from TMDB IDs. Use VidNest only where embedding is permitted and only for content you are authorized to distribute or display. TMDB provides metadata and imagery; it is not a video hosting service.

## Project structure

- `index.html` — dashboard
- `browse.html` — movie and TV catalogue
- `details.html` — details and TV episode list
- `watch.html` — VidNest player and progress controls
- `watchlist.html` — saved titles
- `history.html` — watched and in-progress titles
- `settings.html` — TMDB token and local data tools
- `css/style.css` — shared visual system
- `js/` — TMDB, local storage and page logic
