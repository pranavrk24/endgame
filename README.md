# Endgame

Personal Steam library tracker focused on **finishing** games (story + achievements).

## Local Setup

1. Clone / copy this folder.
2. `npm install`
3. Copy `.env.example` to `.env` and fill in:
   - `STEAM_API_KEY` — get from https://steamcommunity.com/dev/apikey
   - `STEAM_ID` — your SteamID64
4. `npm run dev` → open http://localhost:4321

## Deploy

Works on Vercel or Netlify. Set the same env vars in the platform dashboard.

## Features (current)

- Library view with playtime
- Personal status (Playing / Story Finished / Completed / Dropped)
- Finish Queue (games close to done or manually queued)
- Selective achievement progress
- Wishlist import
- Local persistence of your notes/status via browser localStorage

## Privacy

API key stays server-side. Your personal tags stay in your browser.
