# Table Town

A little 3D town of Alpharetta's free and low-cost places to eat and get help: the school lunch menu, pantries,
the farmers market, the library and more, plus five Alpharetta landmarks. A student project for the FBLA Website Design event (topic: Community Resource Website).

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
npm run check-data   # lists every record the team hasn't confirmed yet, and every fact to proofread
npm run check:menu   # tests the repeating monthly lunch menu
```

Add `?stats=1` to the town's address (for example `http://localhost:5173/?stats=1`) to see the draw calls in a corner.

## Where things live

- `src/data/` — all content: `places.ts` (the twelve places), `resources.ts` (each researched listing and its source), `menu.ts` (the posted lunch menu; `src/lib/menuCycle.ts` repeats it monthly).
- `src/lib/three/` — the 3D town (`town.ts` holds the layout, `buildings.ts` the buildings).
- `src/styles/tokens.css` — every colour, size and timing. Keep it in step with `PALETTE` in `src/lib/three/palette.ts`.
- Press **P** on the Town page for a 24-second day-to-night time-lapse (presenter mode).

See `../docs/DESIGN-NOTES.md` for why each choice was made, and `../TODO-TEAM.md` for what only the team can do.
