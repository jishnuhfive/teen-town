// src/data/employers.ts — only employers whose own pages state an age.
// Read by an AI research pass on 2026-11-01 from the employers' own pages. The quote is stored with each age. Not phoned. No pay.
export type Employer = {
  id: string; name: string; address: string; addressUrl: string;
  minAge: number; ageQuote: string; ageUrl: string;
  scope: "this location" | "company-wide, store may differ";
  role: string; applyVia: string; applyUrl: string; phone: string | null;
  schedule: "year-round" | "seasonal"; confirmed: string | null; // team phone date
  caveat?: string;
};
export const EMPLOYERS: Employer[] = [
  {
    id: "publix-alpharetta", name: "Publix at Alpharetta", address: "11800 Haynes Bridge Rd Ste B, Alpharetta, GA 30009",
    addressUrl: "https://www.publix.com/locations/556-publix-at-alpharetta",
    minAge: 14, ageQuote: "At least 14 years of age.", ageUrl: "https://jobs.publix.com/job-opening/front-service-clerk/",
    scope: "company-wide, store may differ", role: "Front Service Clerk (the page says \"All retail locations\")",
    applyVia: "Apply on the Publix job page", applyUrl: "https://jobs.publix.com/job-opening/front-service-clerk/", phone: "(770) 752-4960",
    schedule: "year-round", confirmed: null, caveat: "No current opening for 14-year-olds at this store was found.",
  },
  {
    id: "chipotle-windward", name: "Chipotle (Windward Pkwy)", address: "5250 Windward Pkwy, #120, Alpharetta, GA 30004",
    addressUrl: "https://jobs.chipotle.com/job/alpharetta/crew-member/282/71244054432",
    minAge: 16, ageQuote: "Be at least 16 years old", ageUrl: "https://jobs.chipotle.com/job/alpharetta/crew-member/282/71244054432",
    scope: "this location", role: "Crew Member",
    applyVia: "Apply Now on this location's posting", applyUrl: "https://jobs.chipotle.com/job/alpharetta/crew-member/282/71244054432", phone: null,
    schedule: "year-round", confirmed: null, caveat: "The posting says both \"Full Time\" and \"Full and part-time opportunities\".",
  },
  {
    id: "chickfila-rivermont", name: "Chick-fil-A Rivermont Station", address: "8475 Holcomb Bridge Rd, Alpharetta, GA 30022",
    addressUrl: "https://www.chick-fil-a.com/locations/ga/rivermont-station",
    minAge: 16, ageQuote: "ChickfilA Restaurant - PT Team Member (16+)", ageUrl: "https://www.chick-fil-a.com/locations/ga/rivermont-station",
    scope: "this location", role: "PT Team Member",
    applyVia: "Apply now on the restaurant page", applyUrl: "https://www.chick-fil-a.com/locations/ga/rivermont-station", phone: "(770) 640-8280",
    schedule: "year-round", confirmed: null, caveat: "Other Chick-fil-A restaurants in Alpharetta set their own ages.",
  },
  {
    id: "chuck-e-cheese-alpharetta", name: "Chuck E. Cheese", address: "925 North Point Drive, Alpharetta, GA 30022",
    addressUrl: "https://chuckejobs.com/city/alpharetta/",
    minAge: 15, ageQuote: "US Cast Members – 15 years of age, where allowed by law", ageUrl: "https://chuckejobs.com/faqs/",
    scope: "company-wide, store may differ", role: "Cast Member",
    applyVia: "Company careers site", applyUrl: "https://chuckejobs.com/city/alpharetta/", phone: null,
    schedule: "year-round", confirmed: null, caveat: "The local application link was not verified. Company recruiting email: recruit@cecentertainment.com.",
  },
  {
    id: "city-wills-park-pool", name: "City of Alpharetta · Wills Park Pool lifeguard", address: "1815 Old Milton Pkwy, Alpharetta, GA 30009",
    addressUrl: "https://www.governmentjobs.com/careers/alpharetta/jobs/newprint/5197738",
    minAge: 16, ageQuote: "16 years of age by starting date.", ageUrl: "https://www.governmentjobs.com/careers/alpharetta/jobs/newprint/5197738",
    scope: "this location", role: "Seasonal lifeguard (posting says 18–45 hours per week, closing date \"Continuous\")",
    applyVia: "City of Alpharetta job site", applyUrl: "https://www.governmentjobs.com/careers/alpharetta", phone: "678-297-6000",
    schedule: "seasonal", confirmed: null, caveat: "Certifications are required (see the posting). Check that the posting is still open.",
  },
];
