# Table Town — design notes

Plain-English notes for the team: what was built at each step, why it helps the people using the site, and which
rubric row it supports. Use these as speaker notes.

## 1. Project setup, tokens and fonts
- **Built:** a Vite + React + strict TypeScript project, one design-token file (`tokens.css`) with every colour, size, radius and timing, a global stylesheet, and three fonts bundled into the site (Fraunces, Plus Jakarta Sans, Atkinson Hyperlegible).
- **Why:** one place for every colour means every page matches, and every text colour pair was checked for contrast. Fonts are bundled so the site still looks right on unreliable conference Wi-Fi.
- **Rubric:** UX Design (consistency, colour, type); Website Features (works offline).

## 2. The 3D town
- **Built:** the floating island, seven buildings, the Stamp Tree, Pip the peach, walkers, clouds, day and night. Drawn live with three.js using flat colours and cartoon outlines; no image files.
- **Why:** a small, friendly town makes "where can I get food help?" feel less like a form and more like a place you can explore. Every building is also a real button, so nobody needs the 3D view to use the site.
- **Rubric:** Website Features (interactivity), UX Design (visual appeal), Accessibility.

## 3. The shell: header, tab bar, settings
- **Built:** the same header, footer line and five-tab bar on every page; a "Make it comfortable" settings sheet (calm motion, 2D town, bigger text, high contrast, easy-read font, sound); page changes cross-fade and move focus to the new heading.
- **Why:** people always know where they are and how to get back. The settings let each visitor make the site work for their eyes, attention and device.
- **Rubric:** Consistent pages; UX Design; Accessibility.

## 4. Data, place panels, filters, time travel, stamps
- **Built:** the data files (one real record, the school lunch, plus clearly tagged sample records), the place panel with "Before you go" checklists and source lines, filter chips that wash out places that don't match, time travel, and passport stamps.
- **Why:** we never invent facts. When something isn't checked, the site says "Not verified yet — call ahead" instead of guessing. Time travel answers "who is open late on Sunday?". Stamps reward exploring without shaming anyone.
- **Rubric:** Website Features (filters, time travel, passport); sources (every card's source line); honesty.

## 5. Lunch, Help, Plan, Passport, About and the 2D town
- **Built:** the real Alpharetta High lunch menu for five weeks (typed from the district's menu pages), a searchable directory with a "Suggest a place" form, a printable week plan, the passport page, the About page with sources and live metrics, and a full flat version of the town.
- **Why:** these pages are plain and fast so anyone can use them on any phone. The menu shows a "Veg" pill and a vegetarian-only switch. The plan prints on one page for the fridge door.
- **Rubric:** Website Features (plan, print, 2D mode); Planning/Development (About #how); metrics (About #metrics).

## 6. Motion polish
- **Built:** letter-by-letter title reveals, cards that rise in, the stamp "slam", a peach burst at 3, 7 and 12 stamps, chip fills, the sliding tab pill, and presenter mode (press P).
- **Why:** small, warm feedback tells people their tap worked. Nothing loops for attention except today's lunch chip, and all of it turns off with "Calm".
- **Rubric:** UX Design (motion with an off switch); interactivity.

## 7. Calm motion, lite mode, WebGL failure, print
- **Built:** "Calm" removes every animation; phones and slow devices get a lighter town; if 3D can't start, the 2D town appears with a "Try again" button; the print stylesheet prints one place sheet or one week plan cleanly.
- **Why:** the site must work for someone on an old phone, with motion sensitivity, or with a printer at the library.
- **Rubric:** Accessibility; multiple platforms; interactivity error-free.

## 8–9. Checks, scripts and docs
- **Built:** `npm run check-data` lists every sample, unverified or out-of-date record; README, these notes and `TODO-TEAM.md`.
- **Why:** before presenting, one command tells us whether any content still needs checking.
- **Rubric:** sources; Planning/Development.

---

# Alpharetta Edition (update, 1 November 2026)

## A1. The bigger town
- **Built:** the island grew from 35 × 35 to 50 × 50 units, and five Alpharetta landmarks joined the original seven: City Hall on the Town Green, Ameris Bank Amphitheatre, Avalon, Big Creek Greenway and Wills Park. They use the same cartoon style and light up at night.
- **Why:** visitors recognise their own town at a glance, which makes the site feel local and trustworthy. Merging every still part of a building into a few meshes cut the draw calls from about 1,100 (seven buildings) to about 500 (twelve), so it stays smooth on phones (about 440 in lite mode). On tall phones the camera now steps back far enough to fit the whole island.
- **Rubric:** UX Design (visual appeal, performance), Website Features (interactivity), multiple platforms.

## A2. Real Alpharetta information
- **Built:** every service building now holds real, researched records (Alpharetta High's lunch and meal applications, North Fulton Community Charities, the Alpharetta Library, the Farmers Market, 2-1-1, SNAP, STARline, CAPS, St. James UMC's pantry, the Community Garden and Grow-A-Row). Each card names its source, the web address, and "read 1 Nov 2026".
- **Why:** researched is not the same as confirmed. Until the team calls a place, its card says "Not confirmed by our team yet" and its building says "Unverified", and hours are never used to claim "Open now". This keeps us honest with people who may be relying on the information.
- **Rubric:** sources (every card's source line), content quality, honesty.

## A3. The interface for 12 places
- **Built:** landmarks show a "Landmark" flag instead of a status dot, a "Did you know?" list, and never fade when filters are on (filters are about services, and count the seven service buildings only). The Passport has 18 stamps, including five landmark visits and an "Explorer" stamp; the Stamp Tree grows 18 peaches. About has a "Why Alpharetta" section listing every source.
- **Why:** landmarks give people a reason to explore without mixing tourist spots up with places to get help.
- **Rubric:** Website Features (passport, filters), consistency, accessibility (every label is a real button with a spoken name such as "City Hall, landmark").

## A4. A lunch menu for any day
- **Built:** the district posts one month, and the same month repeats. The Lunch and Plan pages now show a menu for any school day: the posted menu first, otherwise the matching day of the monthly cycle, tagged "Usual menu · repeats each month". `npm run check:menu` tests the rule.
- **Why:** Lunch and Plan never run empty, and the tag tells people exactly how sure we are.
- **Rubric:** Website Features (lunch, plan), honesty.

## A5. Checks and the confirm kit
- **Built:** `npm run check-data` lists every unconfirmed record, every unconfirmed set of hours, and every "Did you know?" fact to proofread. `TODO-TEAM.md` has a confirm-by-phone kit with each phone number and the questions to ask.
- **Presenting tip:** after the team confirms a record, its card and the About page's "Where this information came from" list say "Confirmed {date}". In the demo, point out that every card says how recent and how confirmed its information is.

---

# Teen Town (update, 1 November 2026)

## T1. Rename and re-aim the town
- **Built:** the app is now Teen Town, Alpharetta's guide for teens, with three kinds of places: Give (volunteer), Work (first jobs) and Go (places to be). The twelve buildings keep their 3D shapes; their names and jobs changed (for example the old pantry is now "Neighbor Aid", the old help center is the "Work Permit Office").
- **Why:** teens told us they need volunteer hours, a first job and places to go; one town that answers all three is easier than three websites. Keeping the 3D style means no new art and no new performance risk.
- **Rubric:** Planning (clear audience), Website Features, consistency.

## T2. Teen data
- **Built:** 30 researched records, each tagged with a track (give, work, go, school), a minimum age when the organisation's own page states one, and whether a parent must sign. A separate list of five employers keeps the exact age quote from each employer's own page and whether it applies to that store or company-wide. Records for adults (SNAP, senior and child-care lines, a church pantry) were removed from the teen build.
- **Why:** teens need to know "am I old enough?" before anything else, and a quote with its link lets anyone check our work. Where our first list disagreed with an official page, the official page won.
- **Rubric:** sources, content quality, honesty.

## T3. Logic modules and tests
- **Built:** three small, tested modules: Georgia's work-hour rules for 14–15 year olds ("Can I work today?", with summer hours through Labor Day), the hours-log maths (totals, milestones at 10/25/50/100, tree growth, CSV export) and the Google Maps link builders. `npm run check:teen` tests them.
- **Why:** rules about minors' work must be right every time, so they live in one place with tests instead of being scattered through the pages.
- **Rubric:** interactivity error-free, Planning/Development.

## T4. Google Maps preview
- **Built:** every place with an address has a map card. Nothing loads from Google until the visitor presses "Show map"; then the Maps Embed API shows a live map they can pan and zoom. "Open in Google Maps" and "Directions" always work, and the address and web link are plain text too.
- **Why:** teens need to know how to get there. Loading the map only on request keeps the site fast, keeps it private (no request to Google until asked) and means a missing key or no Wi-Fi at the competition just shows the text card.
- **Rubric:** Website Features, UX, privacy and offline use.

## T5. Pages: age, filters, Work, Hours, Lunch, Passport
- **Built:** an optional "About you" (age and grade) that marks every role "You can · 16+" or "Not yet · 16+" (never hidden) and dims buildings a teen can't use yet; new filters (Volunteer, Work, Hang out, Free, Open now); a Work page with "Can I work today?", a five-step permit checklist and employer cards with their quoted ages; an Hours page to log, edit and delete hours (with undo), see milestones, print a sheet a supervisor can sign, export a CSV and copy an hours-letter request; the lunch planner now lives inside Lunch with a "Need help yourself?" box; 18 new stamps for giving, working, going and school. The Stamp Tree grows with volunteer hours (0.82 to 1.18 scale, never more).
- **Why:** each feature answers a real teen question ("Am I old enough?", "Can I work after school?", "How do I prove my hours?"). Everything personal stays on the device, and the page says so.
- **Rubric:** Website Features, interactivity, UX, privacy.

## T6. Docs and checks
- **Built:** `TODO-TEAM.md` has a confirm-by-phone kit for every record and employer (built from the data, so the numbers match), the call priority list and the Google Maps key steps; `docs/USER-TEST.md` is a five-task test script for five teens; `docs/DEMO.md` is a seven-minute demo that opens with Maya, a 15-year-old. `npm run check-data` now also fails on broken records (missing track, bad age, non-https sign-up links, missing read date) and lists every employer until it is confirmed.
- **Why:** the site is only as trustworthy as its data, so the team has one checklist and one command to see what is left.
- **Presenting tip:** every card says where it was read and when, and whether our team has confirmed it. Say so in the demo.

## T7. Online check and labels removed
- **Built:** every record was re-checked online on 2 November 2026 and corrected where the official page differed (for example NFCC's food pantry hours and first-visit rules, and the Foster Care Support Foundation's phone number). The "Unverified" and "Not confirmed by our team yet" labels were removed.
- **Why:** the demo shows the most accurate information we could find, with each card's source and date. These were online checks, not phone calls, so people should still call before they go.
- **Rubric:** sources, content quality.
