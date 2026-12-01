# EventFlow AI

An AI‑powered event‑planning web app, built for the Group 1 project in *Applying Project Management Principles in IT*. It reflects the project through the latest approved change request **CR‑002** (expansion to a multi‑event, multi‑tenant enterprise tier).

**This is a real, deployable web app** (static frontend + serverless API functions), not a static mock. With your own API keys it pulls **live venues and vendors** and parses **plain‑language, bilingual (English / 中文)** briefs.

## Features

**Planner (MVP)**
- Describe an event in plain language — English or 中文 — and **Gemini** extracts type, guests, budget, city, date, plus style / religion / officiant / cuisine.
- If important details are missing (e.g. a wedding's religion or officiant), the app **asks follow‑up questions** before finalizing.
- Computes a **budget allocation** and a **planning timeline** (30+ event models).
- Pulls **live venues from Google Places** with **photos**, ratings, price level and an **“check availability”** action (hours + contact to confirm your date).
- Pulls **live vendors** for your biggest budget categories.

**Enterprise (CR‑002)**
- A multi‑tenant portfolio console. Natural‑language AI commands (EN / 中文) update progress, e.g. *“mark TechNova as live”*, *“把 Lumen 发布推到七月”*, *“add a 300‑person gala for Mercy Foundation”*.

## Setup

Requires **Node 18+** (uses the built‑in `fetch`). No dependencies to install.

1. Get two keys:
   - **Google Maps/Places** — Google Cloud Console → enable **Places API** → create an API key → enable billing. <https://console.cloud.google.com/>
   - **Gemini** — <https://aistudio.google.com/apikey>
2. Copy the env template and fill in your keys:
   ```bash
   cp .env.example .env.local
   ```
   Then edit `.env.local`:
   ```
   GOOGLE_MAPS_API_KEY=your_key_here
   GEMINI_API_KEY=your_key_here
   ```
3. Run it locally:
   ```bash
   node server.mjs
   ```
   Open <http://localhost:3000>.

The app still runs without keys — the budget/timeline work, and live‑data panels show a clear “add your key” notice instead of crashing.

## Deploy (Vercel)

1. Push this repo to GitHub.
2. Import it at <https://vercel.com/new>. The `/api/*.mjs` files deploy as serverless functions automatically; `/public` is served as the static site.
3. In the Vercel project **Settings → Environment Variables**, add `GOOGLE_MAPS_API_KEY` and `GEMINI_API_KEY`.
4. Redeploy. Done.

## Project structure

```
public/            static frontend (index.html, app.js)
api/               serverless functions
  intake.mjs       Gemini: parse brief + follow‑up questions
  places.mjs       Google Places: venue/vendor search
  place-details.mjs Google Places: hours + contact (availability)
  photo.mjs        proxies place photos (hides the API key)
  portfolio.mjs    Gemini: enterprise progress updates
  _lib.mjs         shared helpers
server.mjs         local dev server (ignored on Vercel)
```

## Notes & honest limits

- **Real‑time booking availability is not available from any public API** — venues don't expose their booking systems. “Check availability” therefore shows the venue's hours, business status and contact channels so you can confirm your date directly. This is called out in the UI.
- Vendor names/venues come from **Google Places** (real businesses); photos and data are © Google.
- Enterprise portfolio is sample data; AI edits are in‑memory and reset on reload.
- Keep your API keys in `.env.local` / Vercel env vars — **never commit them**.

*Group 1 — EventFlow AI. Prototype for coursework.*
