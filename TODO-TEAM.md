# TODO — things only the team can do (Teen Town)

Nothing here can be done by code. In `app/`, run `npm run check-data` last: it lists everything still unconfirmed
and must say "every record is confirmed and fresh" before you present.

Every record was read on 1 November 2026 from the source named on its card. **Read is not confirmed.** Each card says
"Not confirmed by our team yet" until you phone and set `source.verified`. Hours count for "Open now" only with
`hoursConfirmed: true`, which is allowed only when the hours come from the organisation's own page and the quote is in
`hoursNote` (today only the Alpharetta Library).

## Calls to make first (by priority)
1. [ ] NFCC volunteer line **678-387-4471**
2. [ ] Fulton County Library Volunteer Services **(404) 613-0125**
3. [ ] City of Alpharetta **678-297-6000** and Wills Park **678-297-6100** (current teen jobs, volunteer ages, hours)
4. [ ] Alpharetta High front office **470-254-7640** (work-permit process, permit fee and time, bell schedule, lunch periods)
5. [ ] Senior Services North Fulton **(770) 993-1906 ext. 230**
6. [ ] Alpharetta Community Garden (via its website)
7. [ ] Furkids (website contact)
8. [ ] Every employer in `employers.ts` (list at the end), and the nine employers with no stated age if you want them in
9. [ ] Roswell Recycling Center **(770) 442-8822**
10. [ ] Foster Care Support Foundation **(678) 529-9226**
11. [ ] Historical Society **678-449-6910** (what age can teens volunteer?)
12. [ ] GiGi's Playhouse (ask for the Volunteer Coordinator)

Be polite, say you are students making a free community website, write down who you spoke to, and never share a
person's private details on the site.

## Confirm kit (one section per record)
Standard questions: *"Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are
the days and hours? Where do they check in?"*

### School lunch at Alpharetta High — Lunch Hall (`ahs-school-lunch`)
- [ ] Contact: **(470) 254-7640**. Compare with: https://nutrition.fultonschools.org/MealPrices
- Ask: "What are your days and hours? Is this still the right address (3595 Webb Bridge Road, Alpharetta, GA 30005)? Is there anything people should bring?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Free and reduced-price school meals — Lunch Hall (`fcs-free-reduced`)
- [ ] Contact: **(470) 254-2220 · freeandreduced@fultonschools.org**. Compare with: https://nutrition.fultonschools.org/FreeAndReducedFAQ
- Ask: "What are your days and hours? Is this still the right address (School Nutrition Program, 6201 Powers Ferry Road NW, Atlanta, GA 30339 (mailing address))? Is there anything people should bring?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Need help yourself? Dial 2-1-1 — Lunch Hall (`georgia-211`)
- [ ] Contact: **2-1-1**. Compare with: https://fulcolibrary.org/emergency-assistance
- Ask: "What are your days and hours? Is this still the right address (none listed)? Is there anything people should bring?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Need food? North Fulton Community Charities Food Pantry — Neighbor Aid (`nfcc-food-pantry`)
- [ ] Contact: **(770) 640-0399**. Compare with: https://www.foodhelpline.org/locations/fulton_3
- Ask: "What are your days and hours? Is this still the right address (11270 Elkins Road, Roswell, GA 30076)? Is there anything people should bring?"
- Then set `source.verified: "YYYY-MM-DD"`, and `hoursConfirmed: true` only if the hours match.

### Alpharetta Library — Library & History (`alpharetta-library`)
- [ ] Contact: **404-613-6735**. Compare with: https://www.fulcolibrary.org/locations/ALPH/
- Ask: "What are your days and hours? Is this still the right address (10 Park Plaza, Alpharetta, GA 30009)? Is there anything people should bring?"
- Then set `source.verified: "YYYY-MM-DD"`, and `hoursConfirmed: true` only if the hours match.

### Alpharetta Farmers Market — Farmers Market (`alpharetta-farmers-market`)
- [ ] Contact: **678-297-6133 · manager@alpharettafarmersmarket.com**. Compare with: https://www.awesomealpharetta.com/events/alpharetta-farmers-market/
- Ask: "What are your days and hours? Is this still the right address (Alpharetta City Center Town Green, 2 Park Plaza, Alpharetta, GA)? Is there anything people should bring?"
- Then set `source.verified: "YYYY-MM-DD"`, and `hoursConfirmed: true` only if the hours match.

### Alpharetta Community Garden — Outdoors & Animals (`alpharetta-community-garden`)
- [ ] Contact: **no phone listed: use alpharettacommunitygarden.org**. Compare with: https://www.awesomealpharetta.com/play/attraction/alpharetta-community-garden-wills-park
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Grow-A-Row at Old Rucker Farm — Outdoors & Animals (`grow-a-row`)
- [ ] Contact: **678-297-6000**. Compare with: https://patch.com/georgia/alpharetta/city-alpharetta-new-grow-row-program-receives-abundant-volunteer-support
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Alpharetta City Hall — City Jobs (`alpharetta-city-hall`)
- [ ] Contact: **678-297-6000**. Compare with: https://en.wikipedia.org/wiki/Alpharetta,_Georgia
- Check: "Is the address (2 Park Plaza, Alpharetta, GA) right?" and proofread the "Did you know?" facts.
- Then set `source.verified: "YYYY-MM-DD"`.

### Ameris Bank Amphitheatre — Amphitheatre (`ameris-bank-amphitheatre`)
- [ ] Contact: **no phone listed: use the source page**. Compare with: https://en.wikipedia.org/wiki/Ameris_Bank_Amphitheatre
- Check: "Is the address (2200 Encore Parkway, Alpharetta, GA) right?" and proofread the "Did you know?" facts.
- Then set `source.verified: "YYYY-MM-DD"`.

### Avalon — Avalon (`avalon`)
- [ ] Contact: **no phone listed: use the source page**. Compare with: https://en.wikipedia.org/wiki/Alpharetta,_Georgia
- Check: "Is the address (Avalon Alpharetta GA) right?" and proofread the "Did you know?" facts.
- Then set `source.verified: "YYYY-MM-DD"`.

### Big Creek Greenway — Big Creek Greenway (`big-creek-greenway`)
- [ ] Contact: **no phone listed: use the source page**. Compare with: https://www.awesomealpharetta.com/alpharettas-parks-trails-open-spaces/
- Check: "Is the address (Haynes Bridge Park, 10701 Haynes Bridge Road, Alpharetta, GA) right?" and proofread the "Did you know?" facts.
- Then set `source.verified: "YYYY-MM-DD"`.

### Wills Park — Wills Park (`wills-park`)
- [ ] Contact: **678-297-6100**. Compare with: https://www.awesomealpharetta.com/alpharettas-parks-trails-open-spaces/
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Student volunteering at NFCC — Neighbor Aid (`nfcc-student-volunteer`)
- [ ] Contact: **678-387-4471 · vsharma@nfcchelp.org**. Compare with: https://nfcchelp.org/student-volunteer-opportunities/
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- We show **16+**. Check it.
- Then set `source.verified: "YYYY-MM-DD"`.

### Senior Services North Fulton — Neighbor Aid (`senior-services-nf`)
- [ ] Contact: **(770) 993-1906 ext. 230**. Compare with: https://ssnorthfulton.org/volunteer/
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Volunteer at the library — Library & History (`fcls-volunteer`)
- [ ] Contact: **(404) 613-0125 · vol.services@fultoncountyga.gov**. Compare with: https://fulcolibrary.org/volunteer-at-fcls
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Furkids youth volunteering — Outdoors & Animals (`furkids-youth`)
- [ ] Contact: **(770) 613-0880**. Compare with: https://furkids.org/volunteer/youth-opportunities
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- We show **13+**. Check it.
- Then set `source.verified: "YYYY-MM-DD"`.

### Foster Care Support Foundation — Neighbor Aid (`fcsf`)
- [ ] Contact: **(678) 529-9226**. Compare with: https://www.fulcolibrary.org/wp-content/uploads/sites/94/2026/05/5.29.26-Alternative-Volunteer-Opportunities-Flyer-Youth.pdf
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### GiGi's Playhouse Atlanta — Neighbor Aid (`gigis-playhouse`)
- [ ] Contact: **no phone listed: use https://gigisplayhouse.org/atlanta/volunteer**. Compare with: https://gigisplayhouse.org/atlanta/volunteer
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Alpharetta & Old Milton County Historical Society — Library & History (`alpharetta-historical-society`)
- [ ] Contact: **678-449-6910 · info@aomchs.org**. Compare with: https://aomchs.org/contact.php
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`, and `hoursConfirmed: true` only if the hours match.

### Roswell Recycling Center — Outdoors & Animals (`roswell-recycling`)
- [ ] Contact: **(770) 442-8822**. Compare with: https://www.fulcolibrary.org/wp-content/uploads/sites/94/2026/05/5.29.26-Alternative-Volunteer-Opportunities-Flyer-Youth.pdf
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- We show **16+**. Check it.
- Then set `source.verified: "YYYY-MM-DD"`.

### Chattahoochee Nature Center — Outdoors & Animals (`chattahoochee-nature-center`)
- [ ] Contact: **(770) 992-2055**. Compare with: https://www.fulcolibrary.org/wp-content/uploads/sites/94/2026/05/5.29.26-Alternative-Volunteer-Opportunities-Flyer-Youth.pdf
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### AHS Community Service Graduation Cord — Hours & Awards (`ahs-service-cord`)
- [ ] Contact: **(470) 254-7640 · talelek@fultonschools.org**. Compare with: https://alpharettahs.fultonschools.org/activities/community-service-honor-cord
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### FBLA Business Achievement Awards 2026–27 — Hours & Awards (`fbla-baa`)
- [ ] Contact: **no phone listed: use https://www.fbla.org/hs-baa-26-27/**. Compare with: https://www.fbla.org/hs-baa-26-27/
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Georgia's rules for teen workers — Work Permit Office (`ga-work-rules`)
- [ ] Contact: **no phone listed: use https://dol.georgia.gov/document/child-labor/child-labor-summary-sheet/download**. Compare with: https://dol.georgia.gov/node/1731
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- We show **14+**. Check it.
- Then set `source.verified: "YYYY-MM-DD"`.

### Get your work permit at Alpharetta High — Work Permit Office (`ahs-work-permit`)
- [ ] Contact: **(470) 254-7640 · franchakme@fultonschools.org**. Compare with: https://alpharettahs.fultonschools.org/students-families/adap-certificate-of-enrollment-work-permit-requests
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- We show **14+**. Check it.
- Then set `source.verified: "YYYY-MM-DD"`.

### City of Alpharetta summer and seasonal jobs — City Jobs (`alpharetta-city-jobs`)
- [ ] Contact: **678-297-6000**. Compare with: https://www.ajc.com/neighborhoods/north-fulton/alpharetta-hiring-for-all-summer-jobs/QDM4HHQ6SFBQHIWS4CEX7BVZ74
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- We show **16+**. Check it.
- Then set `source.verified: "YYYY-MM-DD"`.

### Furkids Thrift Store (Johns Creek) — Outdoors & Animals (`furkids-thrift-johns-creek`)
- [ ] Contact: **770-613-0880 ext. 101**. Compare with: https://furkids.org/thrift-store/
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`, and `hoursConfirmed: true` only if the hours match.

### Arts Alpharetta — Library & History (`arts-alpharetta`)
- [ ] Contact: **no phone listed: use https://www.artsalpharetta.org/volunteer.html**. Compare with: https://www.artsalpharetta.org/volunteer.html
- Ask: "Are you taking teen volunteers/hires? How old do they have to be? What do they sign? What are the days and hours? Where do they check in?"
- Then set `source.verified: "YYYY-MM-DD"`.

### Autrey Mill Nature Preserve — Big Creek Greenway (`autrey-mill`)
- [ ] Contact: **678-366-3511**. Compare with: https://autreymill.org/get-involved/
- Check: "Is the address (9770 Autrey Mill Road, Johns Creek, GA 30022) right?" and proofread the "Did you know?" facts.
- Then set `source.verified: "YYYY-MM-DD"`.

## Employers (`app/src/data/employers.ts`)
Ask the manager: "How old do you have to be to work here, and how do I apply?" Then set `confirmed` to the date.

- [ ] **Publix at Alpharetta** — (770) 752-4960 · we show 14+ (company-wide, store may differ) · https://jobs.publix.com/job-opening/front-service-clerk/
- [ ] **Chipotle (Windward Pkwy)** — no phone listed (use the job page) · we show 16+ (this location) · https://jobs.chipotle.com/job/alpharetta/crew-member/282/71244054432
- [ ] **Chick-fil-A Rivermont Station** — (770) 640-8280 · we show 16+ (this location) · https://www.chick-fil-a.com/locations/ga/rivermont-station
- [ ] **Chuck E. Cheese** — no phone listed (use the job page) · we show 15+ (company-wide, store may differ) · https://chuckejobs.com/faqs/
- [ ] **City of Alpharetta · Wills Park Pool lifeguard** — 678-297-6000 · we show 16+ (this location) · https://www.governmentjobs.com/careers/alpharetta/jobs/newprint/5197738

## Research tasks (not found yet — leave out of the app until you find a source)
- [ ] A community fridge in Alpharetta, and a Georgia WIC clinic that serves North Fulton.
- [ ] The Alpharetta Library's teen programs (a teen Maker Lab event page was reported; add it only after the team opens it).
- [ ] Alpharetta High's lunch periods and the work-permit fee and processing time.
- [ ] NFCC's confirmed food-pantry hours (two listings disagree) and its official website.
- [ ] A street address for Avalon; an event location for Arts Alpharetta (only a mailing address was found).
- [ ] Whether Community Garden beds cost money and what age volunteers must be; whether Grow-A-Row (2021) still runs.
- [ ] Where Furkids puppy socialization happens; Sadie's Place's address (from a 2020 news report).
- [ ] "North Fulton Coordinated Entry" (404-612-0720): find out what it is before adding it.
- [ ] Hiring ages for Kroger, Walmart, McDonald's, Culver's, Burger King, Taco Bell, Panera, Jimmy John's and Lava Island (official pages gave none).
- [ ] Current City of Alpharetta teen jobs (the overview is from 2021–2022 news reports).

## The lunch menu (`app/src/data/menu.ts`, `app/src/lib/menuCycle.ts`)
- [ ] Confirm with the district that the menu repeats each month, and fill `NO_SCHOOL` from the school calendar (never guess breaks).
- [ ] Run `npm run check:menu` after any change.

## Google Maps key (optional; the map card works without it)
1. Create a Google Cloud project (Google may ask for a billing account even though the Maps Embed API is documented as free).
2. Enable **Maps Embed API** and create an API key.
3. Restrict the key to the Maps Embed API only, and to HTTP referrers `http://localhost:5173/*` and your deployed domain.
4. In `app/`, create `.env.local` with `VITE_GOOGLE_MAPS_KEY=your-key`. Never commit it (`.env.local` is in `.gitignore`).
5. While online, take a screenshot of a map for the slides; on competition day without Wi-Fi the text card still works.

## Fill in, test and measure
- [ ] About `#why`: your own words and your survey numbers (replace the TODO-TEAM marker).
- [ ] Run the user test in `docs/USER-TEST.md` with 5 teens; put the numbers in About `#metrics` and `docs/DEMO.md`.
- [ ] Lighthouse (Accessibility ≥ 95), axe and WAVE (0 errors) on every page; check `?stats=1` (under 700 draw calls).
- [ ] Test on a phone, a tablet and a laptop; keyboard only; a screen reader on Town and Work.
- [ ] `npm run build`, then `npm run preview` with Wi-Fi off; record a screen video as the backup.
- [ ] Proofread every word, including every "Did you know?" fact and every quoted age.
