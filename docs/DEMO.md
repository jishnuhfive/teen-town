# Teen Town — 7-minute demo script

Open with a person, not the 3D. Keep the laptop online for the map, but have the offline backup video ready.

| Time | What to say and do |
|---|---|
| **0:00** The problem | "Meet Maya. She's 15. She needs volunteer hours, she wants a first job, and she doesn't know where to start. The answers are on a dozen different websites." |
| **0:45** Set her age | Open Filters → About you → Age 15. "Teen Town now shows what Maya is old enough for. It never hides anything: places for 16+ say 'Not yet · 16+'." |
| **1:30** Volunteer | Tap **Volunteer**, open **Outdoors & Animals**, show Furkids: "Ages 13–18 with a parent", the parent chip, the **Sign up** button, then **Show map** and **Directions**. |
| **3:00** Work | Open **Work**. "Can I work today?": "At 15, on a school day, 3 hours, 7 AM to 7 PM." Then the 5-step work-permit checklist and the employer cards with each employer's own quote. |
| **4:00** Hours | Open **Hours**, log 3 hours at NFCC. Show the totals, the next milestone, the tree growing, the printable sheet with signature lines, and the hours-letter template. |
| **5:00** Lunch | Open **Lunch**: "The district posts one month and it repeats, so any day has a menu, and we label which is which." |
| **5:45** How we checked | Point at a card's source line: "Read from … on 1 Nov 2026 · Not confirmed by our team yet." Explain the phone confirmations and the user-test numbers (from `USER-TEST.md`). |
| **6:30** Accessibility, offline, privacy | Settings (calm motion, text size, contrast, 2D town); works offline; no accounts, nothing leaves the device except the map you ask for. |

## Q&A cheat sheet
- **Why 3D?** It makes the town feel like a place you explore, which keeps teens using it. Every building is also a real button and there is a full 2D mode, so nobody needs the 3D.
- **Is the data accurate?** Every card shows its source and the date we read it, and says whether our team has confirmed it by phone. Where our first list disagreed with an official page, the official page won.
- **Who is it for?** Alpharetta teens (13–18) and their parents.
- **What would you add?** Confirmed hours for every place, more employers with stated ages, and the school calendar for lunch breaks.
- **How do you keep it updated?** All content is in two data files. `npm run check-data` lists every record that isn't confirmed or is out of date.
