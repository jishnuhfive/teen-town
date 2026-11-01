# TODO — things only the team can do

Nothing here can be done by code. Tick each one off before presenting. In `app/`, run `npm run check-data` last:
it lists everything still unconfirmed and must say "every record is confirmed and fresh".

The Alpharetta records in `app/src/data/resources.ts` were researched on 1 November 2026 from the sources named on
each card. **Researched is not confirmed.** Every card says "Not confirmed by our team yet" until you call and set
`source.verified`. Hours only count for "Open now" once you also set `hoursConfirmed: true`.

## Confirm kit (call each place)
For each record: call, ask the questions, then edit the record. Be polite, say you are students making a free
community website, and write down who you spoke to. Only set `hoursConfirmed: true` if the hours they give match
the record exactly (fix the record first if they don't).

### School lunch at Alpharetta High — Lunch Hall (`ahs-school-lunch`)
- [ ] Call **(470) 254-7640**. Source to compare: https://nutrition.fultonschools.org/MealPrices
- Ask: "What are your hours? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (3595 Webb Bridge Road, Alpharetta, GA 30005)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Free and reduced-price school meals — Lunch Hall (`fcs-free-reduced`)
- [ ] Call **(470) 254-2220** or email freeandreduced@fultonschools.org. Source to compare: https://nutrition.fultonschools.org/FreeAndReducedFAQ
- Ask: "What are your hours? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (School Nutrition Program, 6201 Powers Ferry Road NW, Atlanta, GA 30339 (mailing address))?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### North Fulton Community Charities Food Pantry — The Pantry (`nfcc-food-pantry`)
- [ ] Call **(770) 640-0399**. Source to compare: https://www.foodhelpline.org/locations/fulton_3
- Ask: "Are you open Mon/Wed/Fri 09:00–16:30; Tue/Thu 09:00–19:00; Sat 09:00–13:00? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (11270 Elkins Road, Roswell, GA 30076)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed), and only if the hours match, `hoursConfirmed: true`.

### Alpharetta Library — Alpharetta Library (`alpharetta-library`)
- [ ] Call **404-613-6735**. Source to compare: https://fulcolibrary.org/locations
- Ask: "Are you open Mon/Tue 10:00–20:00; Wed/Thu/Fri/Sat 10:00–18:00? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (10 Park Plaza, Alpharetta, GA 30009)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed), and only if the hours match, `hoursConfirmed: true`.

### Alpharetta Farmers Market — Farmers Market (`alpharetta-farmers-market`)
- [ ] Call **678-297-6133** or email manager@alpharettafarmersmarket.com. Source to compare: https://www.awesomealpharetta.com/events/alpharetta-farmers-market/
- Ask: "Are you open Sat 08:30–12:30? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (Alpharetta City Center Town Green, 2 Park Plaza, Alpharetta, GA)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed), and only if the hours match, `hoursConfirmed: true`.

### Dial 2-1-1 — Help Center (`georgia-211`)
- [ ] Call **2-1-1**. Source to compare: https://fulcolibrary.org/emergency-assistance
- Ask: "What are your hours? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (none listed)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Apply for SNAP (food stamps) — Help Center (`georgia-snap`)
- [ ] Call **1-877-423-4746**. Source to compare: https://www.fultoncountyga.gov/-/media/Departments/Community-Development/Fulton-County-HAC-Office-Resource-Guide-5302025-v1.pdf
- Ask: "What are your hours? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (none listed)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Help for seniors: STARline — Help Center (`fulton-starline`)
- [ ] Call **(404) 613-6000**. Source to compare: https://fulcolibrary.org/emergency-assistance
- Ask: "What are your hours? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (none listed)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Help paying for child care: CAPS — Help Center (`georgia-caps`)
- [ ] Call **1-833-442-2277**. Source to compare: https://fulcolibrary.org/emergency-assistance
- Ask: "What are your hours? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (none listed)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### St. James United Methodist Church food pantry — Neighbor Pantries (`st-james-umc-pantry`)
- [ ] Call **(678) 762-1543**. Source to compare: https://www.foodhelpline.org/locations/fulton_3
- Ask: "Are you open 4th Fri 09:30–12:00; 4th Sat 11:30–13:30? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (3000 Webb Bridge Road, Alpharetta, GA 30009)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed), and only if the hours match, `hoursConfirmed: true`.

### Alpharetta Community Garden — Community Garden (`alpharetta-community-garden`)
- [ ] Call **(no phone listed: use the website or visit)**. Source to compare: https://www.awesomealpharetta.com/play/attraction/alpharetta-community-garden-wills-park
- Ask: "What are your hours? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (11925 Wills Road, Alpharetta, GA)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Grow-A-Row at Old Rucker Farm — Community Garden (`grow-a-row`)
- [ ] Call **678-297-6000**. Source to compare: https://patch.com/georgia/alpharetta/city-alpharetta-new-grow-row-program-receives-abundant-volunteer-support
- Ask: "What are your hours? Do people need ID or proof of address? Is there anything to bring? Is this still the correct address (900 Rucker Road, Alpharetta, GA)?"
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Alpharetta City Hall — City Hall (`alpharetta-city-hall`)
- [ ] Call **678-297-6000**. Source to compare: https://en.wikipedia.org/wiki/Alpharetta,_Georgia
- Ask or check: "Is this still the correct address (2 Park Plaza, Alpharetta, GA)?" Proofread the "Did you know?" facts against the source.
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Ameris Bank Amphitheatre — Amphitheatre (`ameris-bank-amphitheatre`)
- [ ] Call **(no phone listed: use the website or visit)**. Source to compare: https://en.wikipedia.org/wiki/Ameris_Bank_Amphitheatre
- Ask or check: "Is this still the correct address (2200 Encore Parkway, Alpharetta, GA)?" Proofread the "Did you know?" facts against the source.
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Avalon — Avalon (`avalon`)
- [ ] Call **(no phone listed: use the website or visit)**. Source to compare: https://en.wikipedia.org/wiki/Alpharetta,_Georgia
- Ask or check: "Is this still the correct address (Avalon Alpharetta GA)?" Proofread the "Did you know?" facts against the source.
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Big Creek Greenway — Big Creek Greenway (`big-creek-greenway`)
- [ ] Call **(no phone listed: use the website or visit)**. Source to compare: https://www.awesomealpharetta.com/alpharettas-parks-trails-open-spaces/
- Ask or check: "Is this still the correct address (Haynes Bridge Park, 10701 Haynes Bridge Road, Alpharetta, GA)?" Proofread the "Did you know?" facts against the source.
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

### Wills Park — Wills Park (`wills-park`)
- [ ] Call **(no phone listed: use the website or visit)**. Source to compare: https://www.awesomealpharetta.com/alpharettas-parks-trails-open-spaces/
- Ask or check: "Is this still the correct address (11925 Wills Road, Alpharetta, GA)?" Proofread the "Did you know?" facts against the source.
- Then set `source.verified: "YYYY-MM-DD"` (the day you confirmed).

## Research tasks (what was NOT found — leave it out of the app until you find a source)
- [ ] A community fridge in Alpharetta. None was verified, so the "Community Fridge" building now shows **Neighbor Pantries**. If you find a real fridge, add it as a record on `fridge` with its address and a source.
- [ ] A Georgia WIC clinic that serves North Fulton.
- [ ] The Alpharetta Library branch's own hours and services (Wi-Fi, computers, printing, summer meals). The record shows the system-wide hours.
- [ ] Alpharetta High's lunch periods (ask the front office), then add them as `hours` on the school-lunch record.
- [ ] NFCC's confirmed hours (two public listings disagree) and its official website.
- [ ] A street address for Avalon (the card uses a map search for now).
- [ ] Whether Alpharetta Community Garden beds cost money, and whether the public can volunteer.
- [ ] Whether Grow-A-Row at Old Rucker Farm is still running (the information found is from 2021).
- [ ] "North Fulton Coordinated Entry" (404-612-0720) is listed in the county guide without a description. Find out what it is before adding it.

## The lunch menu (`app/src/data/menu.ts`, `app/src/lib/menuCycle.ts`)
- [ ] Confirm with the district (or the posted November calendar) that the menu really repeats every month.
- [ ] Fill in `NO_SCHOOL` in `menuCycle.ts` from the Fulton County Schools calendar (ISO date → reason, e.g. Thanksgiving break). Leave it empty until you have the real calendar; never guess breaks.
- [ ] Re-check the posted month (28 Sep – 30 Oct 2026) against the district site. A few lines in the screenshots start with "w/" and have no item above them (8 Oct Entree, 9 Oct Entree, 13 Oct Vegetarian, 30 Sep and 21 Oct Crispy Chicken Basket, 20 Oct Grain). They are kept exactly as shown.
- [ ] Run `npm run check:menu` after any change.

## Fill the About page (`app/src/pages/About.tsx`)
- [ ] `#why`: your survey numbers (replace the TODO-TEAM marker). Only real results.
- [ ] `#alpharetta`: the two "Why Alpharetta" paragraphs, in your own words.
- [ ] `#how`: evidence for each of the five steps (photos of sketches, survey summary, test notes).

## Test with real people
- [ ] At least five people try three tasks (find today's lunch, find a place open late, save and print a place). Time them.
- [ ] Have them fill in the System Usability Scale (SUS); write the score in the About metrics table.
- [ ] Test on three platforms: a phone, a tablet and a laptop (the rubric needs this). Try a screen reader (VoiceOver or NVDA) on Town and Help, including the twelve place labels.

## Measure and paste (About `#metrics`)
- [ ] Lighthouse on every page (Accessibility 100; Best Practices, SEO 90+; Performance 90+ on non-3D pages). Paste LCP, CLS, INP.
- [ ] axe DevTools and WAVE on every page: 0 errors. Paste the results.
- [ ] Open the town with `?stats=1` and note the draw calls (target: under 700, under 550 on a phone).
- Leave a cell empty until you have measured it. Never fill in a guess.

## Before presenting
- [ ] Proofread every word of copy, including every "Did you know?" fact (`npm run check-data` prints them all).
- [ ] `npm run build`, then `npm run preview` with Wi-Fi off, and record a screen video as the offline backup.
- [ ] `npm run check-data` prints nothing left to confirm.
