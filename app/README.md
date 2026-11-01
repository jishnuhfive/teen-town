# Teen Town

Alpharetta's town for teens: where to volunteer (Give), how to get your first job (Work) and where to hang out (Go),
with an hours log, a work-permit checklist and the school lunch menu. All personal data stays on the device. A student project for the FBLA Website Design event (topic: Community Resource Website).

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
npm run check:teen   # tests the work-hour rules, hours log and map links
```

Add `?stats=1` to the town's address (for example `http://localhost:5173/?stats=1`) to see the draw calls in a corner.

## Where things live

- `src/data/` — all content: `places.ts` (the twelve places), `resources.ts` (each researched listing and its source), `menu.ts` (the posted lunch menu; `src/lib/menuCycle.ts` repeats it monthly).
- `src/lib/three/` — the 3D town (`town.ts` holds the layout, `buildings.ts` the buildings).
- `src/styles/tokens.css` — every colour, size and timing. Keep it in step with `PALETTE` in `src/lib/three/palette.ts`.
- Press **P** on the Town page for a 24-second day-to-night time-lapse (presenter mode).

See `../docs/DESIGN-NOTES.md` for why each choice was made, and `../TODO-TEAM.md` for what only the team can do.

## Google Maps preview (optional)

Without a key, every map card shows the address and "Open in Google Maps" / "Directions" buttons. To show live maps,
create `app/.env.local` containing `VITE_GOOGLE_MAPS_KEY=your-key` (a Maps Embed API key restricted to that API and to
your site's address). Never commit it. Step-by-step setup is in `../TODO-TEAM.md`.

## Confirm a record

1. Phone the organisation (numbers and questions are in `../TODO-TEAM.md`).
2. In `src/data/resources.ts`, set `source.verified` to the date you confirmed it (for example `"2026-11-15"`).
3. Only if the hours they gave match, and they come from the organisation's own page, set `hoursConfirmed: true`.
4. For an employer in `src/data/employers.ts`, set `confirmed` to the date.
5. Run `npm run check-data`.
