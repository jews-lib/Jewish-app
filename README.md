# Otzar · אוצר

A living Jewish library for learning and connection. Otzar brings Tanakh, Talmud,
a faithful tikkun, daily learning, and chavruta study into one quiet place —
inspired by [Sefaria](https://www.sefaria.org.il), [tikkun.io](https://tikkun.io),
and [The Mercava](https://www.themercava.com/app/).

## What’s inside

- **Dashboard** — the weekly parsha, daily learning, a quote to carry, and
  recommendations based on what you have been reading.
- **Library** — browse 6,610 Sefaria books across 14 top-level categories, with
  chapter and daf grids.
- **Reader** — Hebrew and English side by side or stacked, with nikkud and
  teamim toggles, font sizing, per-verse highlights and notes, and bookmarks.
- **Tikkun** — all 245 tikkun pages, the 54 parshiyot, aliyah markers, ketiv/kri,
  nikkud/teamim, wrap and sizing controls, keyboard page navigation, and print.
- **Chavruta** — two independent panes, each with its own reference, language,
  and nikkud settings; swap, share, save a pair, and keep shared notes.
- **Search** — Sefaria search with query highlighting, suggestions, recent
  searches, and pagination.
- **Saved** — bookmarks, notes, highlights, and reading history in one private
  workspace with filtering and JSON export.
- **Calendar** — today’s learning, the weekly parsha and aliyot, holidays, Rosh
  Chodesh, and a Hebrew month grid.
- **Discover** — a quote, a random text, curated collections, seven-day learning
  paths, and recommendations.

## Stack

- Next.js 16 (App Router) and React 19
- TypeScript and Tailwind CSS 3
- Sefaria’s open API for texts, calendar, search, and shapes
- Hebcal for holiday and month data
- tikkun.io page JSON for the tikkun layout
- Local-first personalization with `localStorage` — no account, no cloud

## Run locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

```bash
npm run build
npm start
```

## Data

The generated data is committed, so the app runs without a build step:

- `src/data/library.json` — Sefaria’s library index
- `src/data/parshiyot.json` — the 54 parshiyot with tikkun page/line anchors
- `src/data/tikkun-toc.json` and `public/tikkun/` — 245 tikkun pages and their
  table of contents

To regenerate from source, run `npm run data`. The script fetches Sefaria’s
index and expects a local tikkun.io source checkout at
`%TEMP%/tikkun-src/tikkun.io-develop/src/data`; adjust the path in
`scripts/build-data.mjs` if yours lives elsewhere.

## Privacy

Everything personal lives in this browser under `otzar:*` keys: bookmarks,
notes, highlights, history, searches, settings, and chavruta notes. Clearing
site data clears the library; export from **Saved** first if you want a copy.

## Attribution

- Texts, translations, and search from the open
  [Sefaria](https://www.sefaria.org) library.
- Tikkun page layout from [tikkun.io](https://tikkun.io) (MIT), sourced from
  Sefaria.
- Hebrew calendar events from [Hebcal](https://www.hebcal.com).
- Design and implementation: Otzar.
