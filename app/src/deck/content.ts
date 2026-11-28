// src/deck/content.ts
// Everything the deck says or counts. Numbers are worked out from the site's own data wherever they can be, so the
// deck can't drift away from the website. Anything only the team can measure sits in TEAM, and stays off screen
// until it is filled in: never fill it with a guess.
import { RESOURCES } from "../data/resources";
import { EMPLOYERS } from "../data/employers";
import { PLACES } from "../data/places";

export const TEAM = {
  // From docs/USER-TEST.md, for example { testers: 5, finished: 5, task: "found a volunteer place", seconds: 40 }.
  userTest: null as null | { testers: number; finished: number; task: string; seconds: number },
};

// Measured with Lighthouse 12 (desktop preset) on the production build, 3 Nov 2026. Re-measure if the site changes.
export const MEASURED = {
  lcp: "0.5 s on a laptop", // Lighthouse on the live site, 28 Nov 2026: 0.4–0.5 s on a laptop; 1.7–2.4 s on a slow phone, 3.3 s for the 3D town
  cls: "0",
};

export type Task = "lunch" | "hours" | "give" | "work" | "steps";
export const TASKS: { id: Task; label: string }[] = [
  { id: "lunch", label: "Find lunch" },
  { id: "hours", label: "Log your hours" },
  { id: "give", label: "Find a place to volunteer" },
  { id: "work", label: "Find work" },
  { id: "steps", label: "Learn how to start" },
];

// The real pages a teen in Alpharetta uses today. Screenshots captured 3 Nov 2026, shown with their addresses.
export const SITES: { file: string; task: Task; url: string }[] = [
  { file: "lunch-menu", task: "lunch", url: "nutrition.fultonschools.org/MenuCalendar" },
  { file: "lunch-prices", task: "lunch", url: "nutrition.fultonschools.org/MealPrices" },
  { file: "lunch-faq", task: "lunch", url: "nutrition.fultonschools.org/FreeAndReducedFAQ" },
  { file: "hours-cord", task: "hours", url: "alpharettahs.fultonschools.org/activities/community-service-honor-cord" },
  { file: "hours-nfcc", task: "hours", url: "nfcchelp.org/student-volunteer-opportunities" },
  { file: "vol-nfcchub", task: "hours", url: "nfcc.volunteerhub.com/vv2/lp/thriftdonationdoorandsorting" },
  { file: "vol-furhub", task: "hours", url: "furkids.volunteerhub.com/vv2" },
  { file: "vol-furkids", task: "give", url: "furkids.org/volunteer/youth-opportunities" },
  { file: "vol-ss", task: "give", url: "ssnorthfulton.org/volunteer" },
  { file: "vol-gigi", task: "give", url: "gigisplayhouse.org/atlanta/volunteer" },
  { file: "vol-foster", task: "give", url: "fostercares.org/volunteer" },
  { file: "vol-chatt", task: "give", url: "chattnaturecenter.org/support-us/volunteer" },
  { file: "vol-autrey", task: "give", url: "autreymill.org/get-involved" },
  { file: "vol-library", task: "give", url: "fulcolibrary.org/volunteer-at-fcls" },
  { file: "vol-arts", task: "give", url: "artsalpharetta.org/volunteer.html" },
  { file: "work-city", task: "work", url: "governmentjobs.com/careers/alpharetta" },
  { file: "work-chuck", task: "work", url: "chuckejobs.com/city/alpharetta" },
  { file: "work-chipotle", task: "work", url: "jobs.chipotle.com/job/alpharetta/crew-member" },
  { file: "work-publix", task: "work", url: "jobs.publix.com/job-opening/front-service-clerk" },
  { file: "work-cfa", task: "work", url: "chick-fil-a.com/locations/ga/rivermont-station" },
  { file: "steps-rules", task: "steps", url: "dol.georgia.gov/child-labor-work-hour-restrictions" },
  { file: "steps-permit", task: "steps", url: "dol.georgia.gov/get-youth-work-permit-online" },
  { file: "steps-ahs", task: "steps", url: "alpharettahs.fultonschools.org/students-families/adap-certificate-of-enrollment-work-permit-requests" },
];

export const PAGE_COUNT = SITES.length;
export const SITE_COUNT = new Set(SITES.map((s) => s.url.split("/")[0])).size;
export const RECORD_COUNT = RESOURCES.length + EMPLOYERS.length;
export const LISTING_COUNT = RESOURCES.length;
export const EMPLOYER_COUNT = EMPLOYERS.length;
export const PLACE_COUNT = Object.keys(PLACES).length;

// WCAG contrast ratio of two colors, so the slide shows the real number for the site's own tokens.
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
};
export const INK_ON_CREAM = contrast("#1e2b24", "#fff8ec").toFixed(1);
