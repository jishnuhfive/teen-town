// src/data/resources.ts
// Every resource in Table Town, researched on 1 November 2026 from the sources named on each record.
// Researched is not confirmed: `source.verified` stays null until the TEAM confirms a record by phone or in person,
// and hours are used for "Open now" only when `hoursConfirmed` is true. Never add a fact without a source.
import type { Hours, Season } from "../lib/hours";
import type { BuildingId } from "../lib/types";

const READ = "2026-11-01";

export type Resource = {
  id: string; place: BuildingId; kind?: "service" | "landmark";
  name: string; org: string; summary: string;
  offers: string[];
  free: boolean | null; kidFriendly: boolean | null; veg: boolean | null; noId: boolean | null;
  hours: Hours; hoursConfirmed?: boolean; season?: Season; hoursNote?: string;
  address: string | null; mapQuery?: string; phone: string | null; email?: string | null; website: string | null;
  bring: string[]; expect: string[]; facts?: string[];
  source: { label: string; url: string | null; read: string | null; verified: string | null };
  placeholder?: boolean;
};

export const RESOURCES: Resource[] = [
  // ─── Lunch Hall ───
  {
    id: "ahs-school-lunch", place: "lunch", name: "School lunch at Alpharetta High", org: "Fulton County Schools School Nutrition Program",
    summary: "Hot lunch and breakfast on school days. In 2026–27 a high school lunch costs $3.35 and breakfast $1.85 at full price, and reduced-price meals cost $0.00 this year.",
    offers: ["A hot lunch with a vegetarian choice every day", "Breakfast before school", "Milk served every day (see the menu)", "Today's menu on the Lunch page"],
    free: null, kidFriendly: true, veg: true, noId: null,
    hours: null, hoursConfirmed: false, hoursNote: "Served on school days during your lunch period. Ask the front office for the lunch periods and add them here.",
    address: "3595 Webb Bridge Road, Alpharetta, GA 30005", phone: "(470) 254-7640", email: null, website: "https://nutrition.fultonschools.org/MenuCalendar",
    bring: [], expect: ["The district says students who get free or reduced-price meals are not singled out at checkout and that this information is kept private.", "Menus can change. Check the district menu calendar."],
    source: { label: "Fulton County Schools Nutrition (meal prices 2026–27); school contact from a public school directory", url: "https://nutrition.fultonschools.org/MealPrices", read: READ, verified: null },
  },
  {
    id: "fcs-free-reduced", place: "lunch", name: "Free and reduced-price school meals", org: "Fulton County Schools School Nutrition Program",
    summary: "Apply once for your whole household. Every household applies again each school year, including 2026–27, and you can apply any time during the year if things change. It can take up to 10 days, and families pay for meals until the application is approved.",
    offers: ["Apply online at myschoolapps.com", "Or give a paper application to the School Nutrition Manager at your youngest child's school, or mail it to the School Nutrition Program", "Children in households that receive SNAP or TANF, foster children, and children who are homeless, runaway or migrant can qualify", "Children in households under the income limits can qualify (the district page lists the limits for every household size)", "In 2026–27 reduced-price meals cost $0.00 because of Georgia Department of Education funding"],
    free: null, kidFriendly: true, veg: null, noId: null,
    hours: null, hoursConfirmed: false, hoursNote: "Call Monday to Friday. Hours are not listed on the district page; ask when you call.",
    address: "School Nutrition Program, 6201 Powers Ferry Road NW, Atlanta, GA 30339 (mailing address)", phone: "(470) 254-2220", email: "freeandreduced@fultonschools.org", website: "https://nutrition.fultonschools.org/FreeAndReducedFAQ",
    bring: ["The names of everyone who lives in your household", "Your household income, or a SNAP or TANF case number if you have one (the form lists exactly what it needs)"],
    expect: ["Example yearly income limits on the district page: $29,526 for a household of one and $40,034 for two. Check the page for your household size.", "Last year's approval only lasts until September 14, 2026, so a new application is needed.", "The district keeps your information private."],
    source: { label: "Fulton County Schools Nutrition: Free & Reduced FAQ", url: "https://nutrition.fultonschools.org/FreeAndReducedFAQ", read: READ, verified: null },
  },

  // ─── The Pantry ───
  {
    id: "nfcc-food-pantry", place: "pantry", name: "North Fulton Community Charities Food Pantry", org: "North Fulton Community Charities (NFCC)",
    summary: "A food pantry in Roswell that serves Alpharetta and nearby ZIP codes. It is the pantry Alpharetta's own Grow-A-Row program grows produce for.",
    offers: ["Free groceries", "Other help from NFCC (call to ask what is offered now)"],
    free: true, kidFriendly: true, veg: null, noId: false,
    hours: [
      { days: [1, 3, 5], open: "09:00", close: "16:30" },
      { days: [2, 4], open: "09:00", close: "19:00" },
      { days: [6], open: "09:00", close: "13:00" },
    ],
    hoursConfirmed: false,
    hoursNote: "Two public listings disagree on the hours: one says Mon/Wed/Fri 9:00–4:30, Tue/Thu 9:00–7:00 and Sat 9:00–1:00; another says Tue until 7:30 and Sat 10:00–1:00 and mentions appointments. The hours shown are the first listing. Call before you go.",
    address: "11270 Elkins Road, Roswell, GA 30076", phone: "(770) 640-0399", email: null, website: null,
    bring: ["A photo ID", "Proof of where you live", "Proof of income (one listing asks for this)"],
    expect: ["The pantry serves ZIP codes 30004, 30005, 30009, 30022, 30075, 30076 and 30097, according to a public listing.", "You may need to fill in an application the first time. Call to ask what to bring."],
    source: { label: "Phone number: Fulton County resource guide; hours, ID and ZIP codes: public food-pantry listings (Lemontree, foodpantries.org)", url: "https://www.foodhelpline.org/locations/fulton_3", read: READ, verified: null },
  },

  // ─── Alpharetta Library ───
  {
    id: "alpharetta-library", place: "library", name: "Alpharetta Library", org: "Fulton County Library System",
    summary: "The Alpharetta branch of the Fulton County Library System, in Alpharetta City Center.",
    offers: ["Books and a library card", "Free programs (ask at the desk)", "A quiet place to read or study"],
    free: true, kidFriendly: true, veg: null, noId: null,
    hours: [
      { days: [1, 2], open: "10:00", close: "20:00" },
      { days: [3, 4, 5, 6], open: "10:00", close: "18:00" },
    ],
    hoursConfirmed: false,
    hoursNote: "Fulton County's library page lists these hours for the whole system (Mon–Tue 10 AM–8 PM, Wed–Sat 10 AM–6 PM). The Alpharetta branch's own hours were not listed there, so confirm them.",
    address: "10 Park Plaza, Alpharetta, GA 30009", phone: "404-613-6735", email: null, website: "https://fulcolibrary.org/locations",
    bring: ["A photo ID if you want a library card (ask the desk what they need)"],
    expect: ["Wi-Fi, computers and printing were not confirmed on the pages we read. Ask at the desk."],
    source: { label: "Fulton County Library System: Locations; Fulton County Government: Library", url: "https://fulcolibrary.org/locations", read: READ, verified: null },
  },

  // ─── Farmers Market ───
  {
    id: "alpharetta-farmers-market", place: "market", name: "Alpharetta Farmers Market", org: "Alpharetta Business Association with the City of Alpharetta",
    summary: "A weekly Saturday-morning market on the Town Green in Alpharetta City Center. In 2026 it runs from April 4 to November 14 and was closed on October 10.",
    offers: ["Fresh local food from market vendors", "SNAP/EBT shoppers can buy $1 and $5 wooden tokens with their EBT card to spend with participating vendors (from a local news report; confirm for this season)", "Tokens cover fresh produce, meats, dairy and grains. They do not cover hot food, alcohol, pet food or supplements."],
    free: false, kidFriendly: true, veg: null, noId: null,
    hours: [{ days: [6], open: "08:30", close: "12:30" }], hoursConfirmed: false,
    season: { from: "2026-04-04", to: "2026-11-14", except: ["2026-10-10"] },
    hoursNote: "Saturdays 8:30 AM–12:30 PM, April 4 to November 14, 2026 (closed October 10). Call the market about bad weather. The 2027 dates are not posted yet.",
    address: "Alpharetta City Center Town Green, 2 Park Plaza, Alpharetta, GA", phone: "678-297-6133", email: "manager@alpharettafarmersmarket.com", website: null,
    bring: ["Your EBT card, if you want to use SNAP tokens", "A bag"], expect: ["Not every vendor takes tokens. Ask at the market table."],
    source: { label: "Awesome Alpharetta (City of Alpharetta tourism site); SNAP tokens: Appen Media news report", url: "https://www.awesomealpharetta.com/events/alpharetta-farmers-market/", read: READ, verified: null },
  },

  // ─── Help Center ───
  {
    id: "georgia-211", place: "help", name: "Dial 2-1-1", org: "United Way of Greater Atlanta 2-1-1",
    summary: "A free helpline and website that points you to local help with food, shelter, counseling and more.",
    offers: ["Call 2-1-1 from any phone", "Search online for local services"],
    free: null, kidFriendly: null, veg: null, noId: null,
    hours: null, hoursConfirmed: false, hoursNote: "Hours were not listed in the sources we read. Call 2-1-1 to find out.",
    address: null, phone: "2-1-1", email: null, website: "http://211online.unitedwayatlanta.org",
    bring: [], expect: ["A person asks what you need and suggests places that can help near you."],
    source: { label: "Fulton County Community Development: resource guide (2025); Fulton County Library: Emergency assistance", url: "https://fulcolibrary.org/emergency-assistance", read: READ, verified: null },
  },
  {
    id: "georgia-snap", place: "help", name: "Apply for SNAP (food stamps)", org: "State of Georgia · Georgia Gateway",
    summary: "SNAP helps families buy groceries. You can apply online with Georgia Gateway.",
    offers: ["Apply online at georgia.gov", "Georgia Gateway online-help hotline: 1-877-423-4746"],
    free: null, kidFriendly: null, veg: null, noId: null,
    hours: null, hoursConfirmed: false, hoursNote: "Hotline hours were not listed. Ask when you call.",
    address: null, phone: "1-877-423-4746", email: null, website: "https://georgia.gov/apply-snap-supplemental-nutrition-assistance-program",
    bring: [], expect: ["The application is online. The hotline helps with the website, not with whether you qualify."],
    source: { label: "Fulton County Community Development: resource guide (2025)", url: "https://www.fultoncountyga.gov/-/media/Departments/Community-Development/Fulton-County-HAC-Office-Resource-Guide-5302025-v1.pdf", read: READ, verified: null },
  },
  {
    id: "fulton-starline", place: "help", name: "Help for seniors: STARline", org: "Fulton County",
    summary: "A Fulton County line for help and services for older adults.",
    offers: ["Call (404) 613-6000"],
    free: null, kidFriendly: false, veg: null, noId: null,
    hours: null, hoursConfirmed: false, hoursNote: "Hours were not listed. Call to ask.",
    address: null, phone: "(404) 613-6000", email: null, website: null,
    bring: [], expect: [],
    source: { label: "Fulton County Library: Emergency assistance", url: "https://fulcolibrary.org/emergency-assistance", read: READ, verified: null },
  },
  {
    id: "georgia-caps", place: "help", name: "Help paying for child care: CAPS", org: "State of Georgia",
    summary: "Child Care and Parent Services (CAPS) gives subsidies to low-income families.",
    offers: ["Call 1-833-442-2277"],
    free: null, kidFriendly: true, veg: null, noId: null,
    hours: null, hoursConfirmed: false, hoursNote: "Hours were not listed. Call to ask.",
    address: null, phone: "1-833-442-2277", email: null, website: null,
    bring: [], expect: [],
    source: { label: "Fulton County Library: Emergency assistance", url: "https://fulcolibrary.org/emergency-assistance", read: READ, verified: null },
  },

  // ─── Neighbor Pantries ───
  {
    id: "st-james-umc-pantry", place: "fridge", name: "St. James United Methodist Church food pantry", org: "St. James United Methodist Church",
    summary: "A church pantry in Alpharetta open on two days each month: the 4th Friday morning and the 4th Saturday late morning.",
    offers: ["Free groceries on pantry days"],
    free: true, kidFriendly: true, veg: null, noId: null,
    hours: [
      { days: [5], open: "09:30", close: "12:00", nth: 4 },
      { days: [6], open: "11:30", close: "13:30", nth: 4 },
    ],
    hoursConfirmed: false,
    hoursNote: "4th Friday 9:30 AM–12:00 PM and 4th Saturday 11:30 AM–1:30 PM, according to a public pantry listing. The listing says it may close on December 25. Call ahead.",
    address: "3000 Webb Bridge Road, Alpharetta, GA 30009", phone: "(678) 762-1543", email: null, website: null,
    bring: [], expect: ["The listing names no requirements. Call to ask."],
    source: { label: "Lemontree food helpline listing", url: "https://www.foodhelpline.org/locations/fulton_3", read: READ, verified: null },
  },

  // ─── Community Garden ───
  {
    id: "alpharetta-community-garden", place: "garden", name: "Alpharetta Community Garden", org: "Alpharetta Arboretum, Inc. (volunteers)",
    summary: "A volunteer-run organic garden at Wills Park with 42 garden beds, open year-round. Gardeners learn, teach and share what they know. Service groups and school groups are welcome to help.",
    offers: ["An educational organic garden", "Service projects for groups", "Garden tours (see the garden's website)"],
    free: null, kidFriendly: true, veg: null, noId: null,
    hours: null, hoursConfirmed: false, hoursNote: "Hours were not listed. Ask through the garden's website before you visit.",
    address: "11925 Wills Road, Alpharetta, GA", phone: null, email: null, website: "alpharettacommunitygarden.org",
    bring: [], expect: ["The pages we read did not say whether the public can join as volunteers or what a bed costs. Ask the garden."],
    source: { label: "Awesome Alpharetta (City tourism site); Alpharetta Community Garden brochure (2021)", url: "https://www.awesomealpharetta.com/play/attraction/alpharetta-community-garden-wills-park", read: READ, verified: null },
  },
  {
    id: "grow-a-row", place: "garden", name: "Grow-A-Row at Old Rucker Farm", org: "City of Alpharetta",
    summary: "A City of Alpharetta program that grows produce for the North Fulton Community Charities food pantry at Old Rucker Farm. The information we found is from 2021, so check that it is still running.",
    offers: ["Residents can volunteer (in 2021: at least five hours a week, with a Friday-morning harvest)", "The City provided seeds and started plants and taught planting (2021)"],
    free: null, kidFriendly: null, veg: null, noId: null,
    hours: null, hoursConfirmed: false, hoursNote: "Not listed. Ask the City of Alpharetta's Community Agriculture Program.",
    address: "900 Rucker Road, Alpharetta, GA", phone: "678-297-6000", email: null, website: "https://www.alpharetta.ga.us/",
    bring: [], expect: ["This is a volunteer program, not a place to get food. To get food, use The Pantry."],
    source: { label: "Patch: Alpharetta Grow-A-Row (April 2021); phone is the City of Alpharetta main line", url: "https://patch.com/georgia/alpharetta/city-alpharetta-new-grow-row-program-receives-abundant-volunteer-support", read: READ, verified: null },
  },

  // ─── Landmarks (no hours; they are not services) ───
  {
    id: "alpharetta-city-hall", place: "cityhall", kind: "landmark", name: "Alpharetta City Hall", org: "City of Alpharetta",
    summary: "City Hall stands in Alpharetta City Center in Downtown, next to the Town Green and the library branch.",
    offers: ["The City's main phone line is 678-297-6000", "The Town Green next door hosts the farmers market and city events"],
    free: null, kidFriendly: null, veg: null, noId: null, hours: null, hoursConfirmed: false, hoursNote: "Office hours were not listed. Call or check the City's website.",
    address: "2 Park Plaza, Alpharetta, GA", phone: "678-297-6000", email: null, website: "https://www.alpharetta.ga.us/",
    bring: [], expect: [],
    facts: ["Alpharetta was chartered on December 11, 1858. It was called Milton until July of that year.", "It was the county seat of Milton County until 1931, when Milton County merged into Fulton County.", "Brooke Street Park, a five-acre park with an arboretum, a stream and a bandstand, is right behind City Hall."],
    source: { label: "Awesome Alpharetta (City tourism site); Wikipedia: Alpharetta, Georgia", url: "https://en.wikipedia.org/wiki/Alpharetta,_Georgia", read: READ, verified: null },
  },
  {
    id: "ameris-bank-amphitheatre", place: "amphitheatre", kind: "landmark", name: "Ameris Bank Amphitheatre", org: "Live music venue",
    summary: "A 12,000-seat outdoor concert venue that opened in 2008. It is the summer home of the Atlanta Symphony Orchestra and hosts touring bands and comedians.",
    offers: ["Concerts and symphony nights (tickets are sold by the venue)"],
    free: false, kidFriendly: null, veg: null, noId: null, hours: null, hoursConfirmed: false, hoursNote: "Open for events only. Check the venue's calendar.",
    address: "2200 Encore Parkway, Alpharetta, GA", phone: null, email: null, website: null,
    bring: [], expect: [],
    facts: ["It opened on May 10, 2008 and holds about 12,000 people.", "It was once called the Verizon Wireless Amphitheatre."],
    source: { label: "Wikipedia: Ameris Bank Amphitheatre", url: "https://en.wikipedia.org/wiki/Ameris_Bank_Amphitheatre", read: READ, verified: null },
  },
  {
    id: "avalon", place: "avalon", kind: "landmark", name: "Avalon", org: "Mixed-use shopping village",
    summary: "An 86-acre mixed-use development that opened in 2014, with shops, restaurants and a central plaza.",
    offers: ["Shops and places to eat (prices vary)"],
    free: null, kidFriendly: null, veg: null, noId: null, hours: null, hoursConfirmed: false, hoursNote: "Each shop sets its own hours.",
    address: null, mapQuery: "Avalon Alpharetta GA", phone: null, email: null, website: null,
    bring: [], expect: [],
    facts: ["It opened in 2014 on 86 acres."],
    source: { label: "Wikipedia: Alpharetta, Georgia", url: "https://en.wikipedia.org/wiki/Alpharetta,_Georgia", read: READ, verified: null },
  },
  {
    id: "big-creek-greenway", place: "greenway", kind: "landmark", name: "Big Creek Greenway", org: "Public trail",
    summary: "A paved, 12-foot-wide trail along Big Creek for walking, running and biking. Sources give its length as about 9 to 12 miles, so check before you quote it.",
    offers: ["A free paved trail", "One entrance is at Haynes Bridge Park"],
    free: null, kidFriendly: true, veg: null, noId: null, hours: null, hoursConfirmed: false, hoursNote: "Park hours were not listed. Check before you go.",
    address: "Haynes Bridge Park, 10701 Haynes Bridge Road, Alpharetta, GA", phone: null, email: null, website: null,
    bring: ["Water", "A bike or comfortable shoes"], expect: [],
    facts: ["The trail runs through the woods along Big Creek on a concrete path."],
    source: { label: "Awesome Alpharetta (City tourism site); Wikipedia: Alpharetta, Georgia", url: "https://www.awesomealpharetta.com/alpharettas-parks-trails-open-spaces/", read: READ, verified: null },
  },
  {
    id: "wills-park", place: "willspark", kind: "landmark", name: "Wills Park", org: "City of Alpharetta",
    summary: "Alpharetta's largest park at about 120 acres, with sports fields, a pool, an equestrian center and walking trails. The Alpharetta Community Garden is inside the park.",
    offers: ["Walking trails and an arboretum", "Sports fields and a pool", "The equestrian center", "The Alpharetta Community Garden (see Community Garden)"],
    free: null, kidFriendly: true, veg: null, noId: null, hours: null, hoursConfirmed: false, hoursNote: "Facility hours were not listed. Check the City's website.",
    address: "11925 Wills Road, Alpharetta, GA", phone: null, email: null, website: "https://www.alpharetta.ga.us/",
    bring: [], expect: [],
    facts: ["The Alpharetta Arboretum at Wills Park was started in September 2008 and has 26 trees.", "A walking-tour brochure of the arboretum is at the Downtown Welcome Center."],
    source: { label: "Awesome Alpharetta (City tourism site); Wikipedia: Alpharetta, Georgia", url: "https://www.awesomealpharetta.com/alpharettas-parks-trails-open-spaces/", read: READ, verified: null },
  },
];
