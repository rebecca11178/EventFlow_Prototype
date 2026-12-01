# EventFlow AI — Prototype

An interactive prototype of **EventFlow AI**, an AI-powered event-planning web app, built for the Group 1 project in *Applying Project Management Principles in IT*.

The prototype reflects the project through the latest approved change request **CR‑002** (expansion to a multi-event, multi-tenant enterprise tier).

## What it does

**Planner (MVP)**
- Describe an event in plain language — **English or 中文** — and the built-in AI extracts the type, guest count, budget, date and city.
- The engine then generates a **budget allocation**, a **planning timeline**, a **vendor/venue shortlist** and **smart reminders**, with a budget check that flags under-funded plans.
- 30+ event models across personal/social and business scenarios.

**Enterprise (CR‑002)**
- A multi-tenant portfolio console for agencies and corporate teams running many events.
- Natural-language AI commands update progress (e.g. *"mark TechNova as live"*, *"把 Lumen 发布推到七月"*, *"add a 300-person gala for Mercy Foundation"*).

## Run it

Open `index.html` in a browser. The AI features use the Claude artifact runtime and are available when the page is opened from claude.ai; without it, all planning features still work manually.

## Notes

- Vendor names and prices are illustrative samples, not real quotes.
- Enterprise tenant data is sample data; AI edits are in-memory and reset on reload.

*Group 1 — EventFlow AI. Prototype for coursework; not a production app.*
