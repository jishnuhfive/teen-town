# Table Town

A little 3D town of free and low-cost places to eat and get help: the school lunch menu, pantries, markets,
the library and more. A student project for the FBLA Website Design event (topic: Community Resource Website).

Built with Vite, React 19, TypeScript (strict), three.js, GSAP and plain CSS. No images: everything is drawn in code.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
```

Development only: add `?demo=1` (for example `http://localhost:5173/?demo=1`) to fill unverified hours with
**fake** demo hours so "Open now" and time travel can be shown. A red "DEMO HOURS — not real" banner appears.
This never happens in a production build.

## Build and preview (the offline backup)

```bash
npm run build        # type-checks, then builds into dist/
npm run preview      # serves dist/ at http://localhost:4173
```

`dist/` works from any folder (it uses relative paths and a hash router): a USB stick, GitHub Pages or Netlify.

## Before presenting

```bash
npm run check-data   # lists every sample, unverified or stale record; must print nothing to fix
```

## Where things live

- `src/data/` — all content: `places.ts` (the seven places), `resources.ts` (each listing), `menu.ts` (the lunch menu).
- `src/lib/three/` — the 3D town (`town.ts` holds the layout, `buildings.ts` the buildings).
- `src/styles/tokens.css` — every colour, size and timing. Keep it in step with `PALETTE` in `src/lib/three/palette.ts`.
- Press **P** on the Town page for a 24-second day-to-night time-lapse (presenter mode).

See `../docs/DESIGN-NOTES.md` for why each choice was made, and `../TODO-TEAM.md` for what only the team can do.
