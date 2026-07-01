# TruckVal AI

AI-assisted valuation and market intelligence portal for the European used heavy truck market.

## Features

- **Dashboard** — filterable market overview with KPIs and charts in one view
- **Listings** — full inventory with sorting, search, CSV export, and comparison selection
- **Analytics** — price trends by make, model, year, country, and axle configuration
- **AI Valuation** — spec-based value estimation with comparable listings, confidence score, and a 6/12/24-month price forecast
- **Market** — make/country breakdowns and price-band distribution
- **Compare** — side-by-side comparison of up to 3 trucks
- **Watchlist & saved searches** — persisted locally in the browser
- **Printable reports** — shareable valuation reports with forecast and methodology

## Stack

TanStack Start (React 19 + TanStack Router/Query), Vite, Tailwind CSS v4, shadcn/ui, Recharts.

Data is a deterministic seeded mock dataset (see `src/lib/truck-data.ts`) — no backend required.

## Getting started

```bash
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run lint`, `npm run format`.
