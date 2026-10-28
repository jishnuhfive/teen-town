# TODO — things only the team can do

Nothing here can be done by code. Tick each one off before presenting. Run `npm run check-data` in `app/` last:
it must say "everything is verified and fresh".

## Research and verify the data (`app/src/data/resources.ts`)
Replace each "Sample: …" record with a real one **you have checked yourselves** (call, visit, or read the official
site). Fill `source.verified` with the date you checked it. Research leads (verify each one before adding):
- [ ] Fulton County Schools Nutrition — free and reduced-price meal applications, the Community Eligibility Provision (CEP) list of schools. Add the menu web address to the school-lunch record (`source.url`) and your lunch periods as `hours`.
- [ ] Atlanta Community Food Bank — the "find food" tool (for the Pantry).
- [ ] North Fulton Community Charities (Pantry / Help Center).
- [ ] Fulton County Library System, Alpharetta branch (Library: programs, Wi-Fi, summer meals).
- [ ] Georgia 211 (dial 211) (Help Center).
- [ ] Georgia WIC (Help Center).
- [ ] SNAP through Georgia Gateway (Help Center / Market).
- [ ] USDA Summer Meal Site Finder (Library).
- [ ] A local farmers market that takes SNAP/EBT (Market Square), a community fridge and a community garden, if they exist near you. If none exist, keep the place but say so honestly.

## Re-check the lunch menu (`app/src/data/menu.ts`)
- [ ] Compare every day (28 Sep – 30 Oct 2026) with the district site. A few lines in the screenshots start with "w/" and have no item above them (8 Oct Entree, 9 Oct Entree, 13 Oct Vegetarian, 30 Sep and 21 Oct Crispy Chicken Basket, 20 Oct Grain). They are kept exactly as shown; fix them if the district site shows what they go with.
- [ ] Add new weeks before the presentation date.

## Fill the About page (`app/src/pages/About.tsx`)
- [ ] `#why`: your survey numbers (replace the TODO-TEAM marker). Only real results.
- [ ] `#how`: evidence for each of the five steps (photos of sketches, survey summary, test notes).
- [ ] `#sources`: the district menu web address.

## Test with real people
- [ ] At least five people try three tasks (find today's lunch, find a place open late, save and print a place). Time them.
- [ ] Have them fill in the System Usability Scale (SUS); write the score in the About metrics table.
- [ ] Test on three platforms: a phone, a tablet and a laptop (the rubric needs this). Try a screen reader (VoiceOver or NVDA) on Town and Help.

## Measure and paste (About `#metrics`)
- [ ] Lighthouse on every page (Accessibility 100; Best Practices, SEO 90+; Performance 90+ on non-3D pages). Paste LCP, CLS, INP.
- [ ] axe DevTools and WAVE on every page: 0 errors. Paste the results.
- Leave a cell empty until you have measured it. Never fill in a guess.

## Before presenting
- [ ] Proofread every word of copy (grammar and spelling are scored).
- [ ] `npm run build`, then `npm run preview`, and record a screen video as the offline backup.
- [ ] `npm run check-data` prints nothing to fix.
