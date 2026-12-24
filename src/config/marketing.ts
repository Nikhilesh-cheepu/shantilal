/**
 * Google Ads / Analytics / Search Console research for the staff "Google & growth" page.
 * The snapshot and findings are a dated review of the live accounts — refresh them after each review.
 */
import { site } from "./site";

const ADS = "https://ads.google.com/aw";
const ADS_ACCOUNT = "ocid=8722461038";
const GA = "https://analytics.google.com/analytics/web/#/a421912234p571511014";
const DOMAIN = new URL(site.url).host.replace(/^www\./, "");
const SC = `https://search.google.com/search-console`;
const SC_PROPERTY = `resource_id=sc-domain%3A${DOMAIN}`;

export type ReportLink = { label: string; hint: string; href: string };

export const REPORTS: { title: string; links: ReportLink[] }[] = [
  {
    title: "Google Ads",
    links: [
      { label: "Overview", hint: "Spend, clicks and results at a glance", href: `${ADS}/overview?${ADS_ACCOUNT}` },
      { label: "Campaigns", hint: "Budget, status and conversions", href: `${ADS}/campaigns?${ADS_ACCOUNT}` },
      { label: "Search terms", hint: "Exact words people typed before clicking", href: `${ADS}/keywords/searchterms?${ADS_ACCOUNT}` },
      { label: "Search insights", hint: "Search themes and trending categories", href: `${ADS}/insights/searchinsights?${ADS_ACCOUNT}` },
      { label: "Asset groups", hint: "Headlines, images, ad strength", href: `${ADS}/assetgroups?${ADS_ACCOUNT}` },
      { label: "Assets", hint: "Sitelinks, call, images, logos, videos", href: `${ADS}/assets?${ADS_ACCOUNT}` },
      { label: "Conversions", hint: "What counts as a result", href: `${ADS}/conversions?${ADS_ACCOUNT}` },
      { label: "Recommendations", hint: "Google's own suggestions", href: `${ADS}/recommendations?${ADS_ACCOUNT}` },
    ],
  },
  {
    title: "Google Analytics",
    links: [
      { label: "Realtime", hint: "Who is on the website right now", href: `${GA}/realtime/overview` },
      { label: "Reports snapshot", hint: "Users, sessions and trends", href: `${GA}/reports/reportinghub` },
      { label: "Traffic acquisition", hint: "Google search vs ads vs direct", href: `${GA}/reports/explorer?r=lifecycle-traffic-acquisition-v2` },
      { label: "Pages", hint: "Which pages patients read", href: `${GA}/reports/explorer?r=all-pages-and-screens` },
      { label: "Events", hint: "Call, WhatsApp, directions, booking taps", href: `${GA}/reports/explorer?r=top-events` },
    ],
  },
  {
    title: "Google Search & Maps",
    links: [
      { label: "Search performance", hint: "Free Google search clicks and queries", href: `${SC}/performance/search-analytics?${SC_PROPERTY}` },
      { label: "Page indexing", hint: "Which pages Google has listed", href: `${SC}/index?${SC_PROPERTY}` },
      { label: "Sitemaps", hint: "Sitemap status", href: `${SC}/sitemaps?${SC_PROPERTY}` },
      { label: "Business Profile", hint: "Maps calls, directions, reviews", href: "https://business.google.com/locations" },
    ],
  },
];

/** Google Ads, campaign "Campaign #1" (Performance Max), all time up to the review date. */
export const ADS_SNAPSHOT = {
  reviewedOn: "24 Dec 2026",
  campaign: "Campaign #1 · Performance Max",
  startedOn: "17 Dec 2026",
  budgetPerDay: 200,
  metrics: [
    { label: "Spent", value: "₹1,494" },
    { label: "Seen", value: "26,961", hint: "impressions" },
    { label: "Clicks", value: "603", hint: "2.24% click rate" },
    { label: "Cost per click", value: "₹2.48" },
    { label: "Results", value: "166", hint: "₹9 each" },
  ],
  results: [
    { label: "Directions on Google Maps", value: 159 },
    { label: "Calls from Google Maps", value: 7 },
    { label: "Website call / WhatsApp / directions taps", value: 0, note: "Tags live — waiting for first results" },
    { label: "Website appointment bookings", value: 0, note: "Not used by the campaign yet" },
  ],
  status: [
    "Eligible (Limited) — all asset groups limited by Google's healthcare ad policy",
    "Limited by budget at ₹200/day",
    "Ad strength: Poor",
    "Location: 12 km around the hospital · Language: English only · All day, all devices",
  ],
  optimizationScore: "92.3%",
  diagnostics: [
    {
      level: "fix",
      title: "Ad strength is poor",
      detail: "Asset Group 1 needs more images (square, landscape, portrait), the logo and a short video.",
    },
    {
      level: "fix",
      title: "Policy: Capitalization",
      detail: "One headline or description is in ALL CAPS (likely “SHANTILAL HOSPITAL”). Rewrite as “Shantilal Hospital”.",
    },
    {
      level: "info",
      title: "Policy: Health in personalized advertising",
      detail: "Normal for every hospital: Google can't target people by health interests. Nothing to fix.",
    },
    {
      level: "optional",
      title: "Limited by budget",
      detail: "Google suggests ₹220/day instead of ₹200: about +10 results a week for about +₹80 a week.",
    },
  ],
  searchSpend: [
    { label: "Unrelated searches (coffee shops, restaurants)", value: "≈ ₹80" },
    { label: "Other hospitals' and clinics' names", value: "≈ ₹134" },
    { label: "Search share of all clicks", value: "128 of 603", hint: "the rest come from Maps, YouTube and Display" },
  ],
  topSearches: [
    { term: "medical near me", clicks: 14, cost: 63.62, results: 9 },
    { term: "nursing near me", clicks: 7, cost: 48.49, results: 6 },
    { term: "coffee shops near me", clicks: 1, cost: 49.02, results: 0, waste: true },
    { term: "doctor near me", clicks: 2, cost: 36.72, results: 0 },
    { term: "kims secunderabad", clicks: 4, cost: 20.58, results: 1, waste: true },
    { term: "shadab gachibowli", clicks: 1, cost: 19.65, results: 1, waste: true },
    { term: "vijaya diagnostic centre near me", clicks: 3, cost: 14.68, results: 3, waste: true },
    { term: "clinic near me", clicks: 4, cost: 8.27, results: 2 },
    { term: "physiotherapy near me", clicks: 1, cost: 6.09, results: 1 },
    { term: "ct scan near me", clicks: 1, cost: 4.51, results: 7 },
  ],
} as const;

export type Priority = "Do now" | "This week" | "This month";

export const ACTIONS: { priority: Priority; title: string; why: string; steps: string[]; href?: string }[] = [
  {
    priority: "Do now",
    title: "Count website bookings as a result",
    why: "All 166 results are Google Maps taps (159 directions, 7 calls). The \"Book appointments\" goal — patients who fill the website form — is used by 0 of 1 campaigns, so Google never learns who actually books.",
    steps: [
      "Campaign #1 → Settings → Goals: add \"Book appointments\" (Website – Appointment booked).",
      "Keep Phone call leads, Contacts (website call and WhatsApp taps) and Get directions.",
      "Leave Engagements, Page views and Begin checkout off the campaign — they are not patients.",
    ],
    href: `${ADS}/campaigns?${ADS_ACCOUNT}`,
  },
  {
    priority: "Do now",
    title: "Block wasted searches with negative keywords",
    why: "≈ ₹214 of ₹667 search spend went to coffee shops, restaurants and other hospitals' names across Hyderabad.",
    steps: [
      "Tools → Shared library → Negative keyword lists → new list \"Not patients\".",
      "Paste the negative keywords below and apply the list to Campaign #1.",
      "Re-check Search terms every Monday and add new junk words.",
    ],
    href: `${ADS}/keywords/searchterms?${ADS_ACCOUNT}`,
  },
  {
    priority: "Do now",
    title: "Fix \"Poor\" ad strength",
    why: "Asset Group 1 has 3 of 5 descriptions, no portrait images, no video and no sitelinks, so Google can only show a few ad formats.",
    steps: [
      "Add the 2 extra descriptions and the headlines suggested below.",
      "Upload 3–5 portrait (4:5) photos: front entrance, reception, OT, ICU bed, a doctor with patient (with consent).",
      "Add a 15–30 second video (a walk-through of the hospital); otherwise Google auto-makes a weak one.",
      "Add sitelinks: Emergency, Book Appointment, Departments, Doctors, Directions. Add a call asset with the 24/7 number.",
    ],
    href: `${ADS}/assetgroups?${ADS_ACCOUNT}`,
  },
  {
    priority: "This week",
    title: "Clear the healthcare policy limit",
    why: "\"All asset groups limited by policy\" means some ads are blocked in some placements. In India hospitals are allowed, but claims and some words trigger limits.",
    steps: [
      "Asset groups → hover the \"Eligible (Limited)\" status to see which asset is flagged.",
      "Remove words like \"cure\", \"guaranteed\", \"best\", \"No. 1\" and prices/discounts on treatments.",
      "If prompted, apply for healthcare certification with the hospital registration.",
    ],
    href: `${ADS}/assetgroups?${ADS_ACCOUNT}`,
  },
  {
    priority: "This week",
    title: "Tighten location and add Telugu & Hindi",
    why: "Ads matched searches in Gachibowli, Kondapur, Banjara Hills and Erragadda — 15–25 km away. Patients mostly come from within 6–8 km. Telugu searches already appear.",
    steps: [
      "Campaign settings → Locations: change 12 km to 7 km around the hospital.",
      "Location options: choose \"Presence: people in or regularly in your locations\".",
      "Languages: add Telugu and Hindi alongside English.",
    ],
    href: `${ADS}/campaigns?${ADS_ACCOUNT}`,
  },
  {
    priority: "This month",
    title: "Then raise the budget, step by step",
    why: "The campaign is \"Limited by budget\", but more money only helps after the steps above. Raise by 20% at a time once website calls and bookings start showing.",
    steps: [
      "Wait 2 weeks after fixing goals, negatives and assets.",
      "If cost per website call/booking looks good, raise ₹200 → ₹250/day, check again a week later.",
    ],
  },
  {
    priority: "This month",
    title: "Grow free Google traffic",
    why: "Search Console and the Business Profile bring patients at zero cost and back up the ads.",
    steps: [
      "Business Profile: reply to every review, post a weekly update (health camp, new doctor, timings), add 10+ fresh photos.",
      "Add services (Emergency, Delivery, Ortho, Dengue care…) to the Business Profile with the matching website page link.",
      "Ask happy patients for a Google review at discharge — share the review link on WhatsApp.",
    ],
    href: "https://business.google.com/locations",
  },
];

/** Search themes and landing pages to target. No volumes shown — check them in Keyword Planner before adding. */
export const KEYWORD_PLAN: { group: string; page: string; why: string; keywords: string[] }[] = [
  {
    group: "Emergency & 24/7",
    page: "/emergency",
    why: "Highest urgency — people call within minutes.",
    keywords: [
      "emergency hospital near me",
      "24 hours hospital near me",
      "hospital open now near me",
      "accident hospital near me",
      "casualty hospital amberpet",
      "icu hospital near me",
    ],
  },
  {
    group: "Hospital near my area",
    page: "/",
    why: "Local searches convert best for a neighbourhood hospital.",
    keywords: [
      "hospital in amberpet",
      "hospital bagh amberpet",
      "hospital near nallakunta",
      "hospital near vidyanagar",
      "hospital near tilak nagar",
      "hospital near ramanthapur",
      "hospital near kachiguda",
      "hospital near golnaka",
      "multispeciality hospital near me",
    ],
  },
  {
    group: "Pregnancy & delivery",
    page: "/departments/gynaecology-delivery",
    why: "High-value, planned admissions.",
    keywords: [
      "maternity hospital near me",
      "normal delivery hospital hyderabad",
      "gynecologist near me",
      "lady doctor near me",
      "pregnancy checkup near me",
    ],
  },
  {
    group: "Bones, joints & fractures",
    page: "/departments/orthopaedics",
    why: "Fractures need same-day care.",
    keywords: [
      "orthopedic doctor near me",
      "fracture treatment hospital",
      "knee pain doctor near me",
      "back pain doctor near me",
      "joint pain treatment",
    ],
  },
  {
    group: "Fever, dengue & general medicine",
    page: "/departments/general-medicine-fever",
    why: "Seasonal spikes — raise budget in monsoon.",
    keywords: [
      "fever doctor near me",
      "dengue treatment hospital",
      "typhoid treatment near me",
      "general physician near me",
      "platelet count low hospital",
    ],
  },
  {
    group: "Children",
    page: "/departments/paediatrics",
    why: "Parents search urgently at night.",
    keywords: ["child specialist near me", "pediatrician near me", "child fever doctor", "kids hospital near me"],
  },
  {
    group: "Surgery",
    page: "/departments/general-surgery",
    why: "Planned, high-value cases.",
    keywords: [
      "gallbladder stone surgery hyderabad",
      "hernia surgery hospital",
      "appendix surgery hospital",
      "laparoscopic surgery hospital",
      "piles treatment hospital",
    ],
  },
  {
    group: "Kidney stone, stomach & liver",
    page: "/departments/gastroenterology-urology",
    why: "Painful — patients come same day.",
    keywords: ["kidney stone treatment", "urologist near me", "stomach pain hospital", "gastroenterologist near me"],
  },
  {
    group: "Diagnostics & physiotherapy",
    page: "/departments/diagnostics-physiotherapy",
    why: "\"ct scan near me\" already brought 7 results — only target scans you offer.",
    keywords: ["x ray near me", "blood test near me", "physiotherapy near me", "ecg test near me"],
  },
];

export const NEGATIVE_KEYWORDS: { label: string; words: string[] }[] = [
  {
    label: "Not looking for a hospital",
    words: ["coffee", "cafe", "restaurant", "hotel", "grand", "food", "veterinary", "dog"],
  },
  {
    label: "Jobs & education",
    words: ["job", "jobs", "vacancy", "salary", "course", "college"],
  },
  {
    label: "Free / government care",
    words: ["free", "government", "esi", "uphc", "dispensary"],
  },
  {
    label: "Other hospitals & labs (far away)",
    words: [
      "kims",
      "yashoda",
      "care hospitals",
      "aig",
      "nims",
      "osmania",
      "fernandez",
      "vijaya diagnostic",
      "tenet",
      "lucid",
      "medplus",
      "gachibowli",
      "kondapur",
      "banjara hills",
      "begumpet",
    ],
  },
];

/** Ready to paste into Asset Group 1. Headlines ≤ 30 characters, descriptions ≤ 90. */
export const AD_COPY = {
  headlines: [
    "Shantilal Hospital Amberpet",
    "Open 24/7 — Walk In Anytime",
    "Emergency Care on Shivam Rd",
    "Delivery & Maternity Care",
    "Fracture & Ortho Specialists",
    "Child Specialist 24/7",
    "Call Our 24/7 Helpline",
  ],
  descriptions: [
    "24/7 emergency, ICU and operation theatre in Bagh Amberpet. Call or walk in anytime.",
    "Specialists in ortho, gynaec, paediatrics and surgery. Book a visit online in 1 minute.",
  ],
  sitelinks: [
    { text: "24/7 Emergency", page: "/emergency" },
    { text: "Book Appointment", page: "/contact" },
    { text: "Our Departments", page: "/departments" },
    { text: "Meet Our Doctors", page: "/doctors" },
    { text: "Patient Reviews", page: "/reviews" },
  ],
} as const;
