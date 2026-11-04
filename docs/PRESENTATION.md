# Teen Town presentation

The deck is a web page that runs the real website inside itself. It needs no internet. The only thing that does is the
optional Google map on a card, and that has its own fallback.

## Start it

```bash
cd app && npm run deck
```

That builds the site and opens the deck at `http://localhost:4173/deck.html`. Use Chrome, plugged in if you can during
practice. Press **F** for full screen. Each time the deck loads, it clears the site's saved data on that browser, so the
demo starts as a first-time visitor.

## Controls

| Key | What it does |
|---|---|
| Right, Space, PageDown (clicker) | Forward |
| Left, PageUp | Back one scene |
| F | Full screen |
| N | Opens the notes window: who speaks, the script and a 7-minute clock |
| Home | Start over |

**One press per slide.** Press once and a demo plays by itself, cursor and all. Press again and you're on the next slide.
Only two places need an extra press:
- The mess: when all 23 pages are up, it waits for you. Press to fuse them.
- The closing slide: one more press makes the site fill the screen for questions.

**Touch the site and it's yours.** Click or scroll inside the live site and the cursor stops. Press forward when you're
ready to move on.

## Timing

Budgeted at 6:30, leaving 30 seconds spare. Speakers A and B are marked in the notes window, and all scripts live in
`app/src/deck/scenes.ts`.

| Speaker | Slide | Seconds | Rubric row |
|---|---|---|---|
| A | Title | 10 | |
| A | You're 15 | 20 | |
| A | The mess, then one town | 55 | Planning (the audit), Features |
| B | Give | 55 | Features, Interactivity, Sources |
| A | Work | 45 | Features, Interactivity |
| B | Log | 35 | Features, Interactivity |
| A | Lunch | 35 | Features, Interactivity |
| B | How we built it | 45 | Planning, Development, Implementation |
| A | For everyone | 30 | UX Design, Accessibility |
| B | Every screen | 20 | Multiple platforms, Consistency |
| B | How we'll know it works | 25 | Metrics, industry terms |
| A + B | One town | 15 | |

## Rules this was built around
- Max three devices: the deck runs on one laptop. Bring a charged battery, because there is no electricity in the
  preliminary round.
- Audio: the deck makes no sound.
- Judges may not click links. Keep the laptop on your side of the table.
- Copyrighted material must be documented: every screenshot shows its real address, and the closing scene credits them.

## Fill these in with your own results
- `TEAM` at the top of `app/src/deck/content.ts` holds your user-test results and SUS score. They stay off the slides until
  you enter them. Use only numbers you measured.
- "How we built it" has two spots in its script marked in [brackets]: how many people you surveyed with one thing you
  learned, and one thing you fixed after testing. Say your real answers.

## If you change the site
- Counts on the slides update by themselves from the site's data.
- Lighthouse numbers in `MEASURED` (`content.ts`) don't: re-run Lighthouse and update them.
- `src/deck/town.jpg` is a frame of the real Town page that the particles form. Retake it if the town changes a lot.
- If the site's wording or controls change, re-run the deck once: the cursor finds controls by their real labels.
