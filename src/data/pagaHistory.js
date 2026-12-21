/* ==========================================================================
   PAGA history & data: the figures behind the Insights history page.

   Plain data, no logic. Every figure here comes from a public source listed
   in SOURCES at the bottom; each entry's `sources` field holds the ids of the
   sources that support it. Do not add a figure without adding its source.
   ========================================================================== */

// Public sources, referenced by id from the entries below.
export const SOURCES = [
  {
    id: 'duane-morris-2006-2023',
    label: 'Duane Morris: PAGA notice counts from DIR data, 2006–2023',
    url: 'https://blogs.duanemorris.com/classactiondefense/2024/01/22/trend-6-paga-filings-reached-an-all-time-high/',
  },
  {
    id: 'duane-morris-2024-2025',
    label: 'Duane Morris: PAGA notice counts from DIR data, 2024–2025 (about 9,981 for 2025)',
    url: 'https://www.lexology.com/library/detail.aspx?g=cb55bf38-b41a-478a-935f-feb233191519',
  },
  {
    id: 'zaller-2025',
    label: 'Zaller Law Group: 2025 PAGA notice count (10,098)',
    url: 'https://www.californiaemploymentlawreport.com/tags/lwda-paga-notices/',
  },
  {
    id: 'procopio-baker-welsh',
    label:
      'Procopio, reporting the Baker & Welsh study commissioned by CABIA (an employer-side advocacy group): average settlements and per-employee payments, pre-reform cases',
    url: 'https://www.procopio.com/resource/paga-reform-deal',
  },
  {
    id: 'brgs-taduran',
    label: 'Ballard Rosenberg Golper & Savitt: Taduran v. Glidewell, statutory maximum and award',
    url: 'https://brgslaw.com/news-and-insights/newsletters/2026/court_-appeal_affirm/',
  },
  {
    id: 'cela-voice',
    label: 'CELA Voice: penalties collected by the state, 2004–2013',
    url: 'http://celavoice.org/tag/paga/',
  },
  {
    id: 'jackson-lewis',
    label: 'Jackson Lewis: average time from notice to resolution',
    url: 'https://www.acc.com/sites/default/files/2025-08/2025-08-20-PAGA-Amendments.pdf',
  },
  {
    id: 'ankura-legal500',
    label: 'Ankura via Legal 500: notices by industry and by filing firm, 12 months to mid-2026',
    url: 'https://www.legal500.com/intelligence/united-states/government-public-sector/the-2025-to-2026-paga-trend-update-|-2-years-out-from-the-2024-reform-where-are-paga-filings-headed',
  },
  {
    id: 'polsinelli',
    label: 'Polsinelli: 65% / 35% split of penalties after the 2024 reform',
    url: 'https://www.polsinelli.com/home-health-home-care-hospice/polsinelli-at-work-blog/california-wage-and-hour-compliance-2026',
  },
];

// Figures in the strip at the top of the page.
export const HEADLINE_FIGURES = [
  {
    value: '11 → about 10,000',
    label: 'PAGA notices a year, 2006 to 2025',
    sources: ['duane-morris-2006-2023', 'duane-morris-2024-2025', 'zaller-2025'],
  },
  {
    value: '$1.12M',
    label:
      'Average court-resolved PAGA settlement, from a study by Baker & Welsh commissioned by CABIA, an employer-side advocacy group, covering pre-reform cases',
    sources: ['procopio-baker-welsh'],
  },
  {
    value: '65 / 35',
    label: 'State / employee split of penalties after the 2024 reform',
    sources: ['polsinelli'],
  },
];

/* PAGA notices filed with the LWDA, by calendar year.
   Only years with a published count are listed. Missing years are gaps and
   stay gaps: never estimate or interpolate a count.
     count    the published number (used for the bar length)
     display  optional text shown instead of the raw number
     note     optional annotation shown beside the bar
     period   'reform' marks years from the 2024 reform onward
              (the reform covers notices filed from June 19, 2024) */
export const FILINGS = [
  { year: 2006, count: 11, note: 'Two years after PAGA took effect' },
  { year: 2013, count: 1606, note: 'After AT&T Mobility v. Concepcion (2011)' },
  { year: 2014, count: 4530, note: 'Iskanian: PAGA waivers unenforceable. Up 182%' },
  { year: 2017, count: 4984 },
  { year: 2018, count: 5732, note: 'Epic Systems upholds class waivers' },
  { year: 2019, count: 6431 },
  { year: 2021, count: 6502 },
  { year: 2022, count: 5817, note: 'Viking River: individual claims go to arbitration. Largest drop' },
  { year: 2023, count: 7780, note: 'Adolph v. Uber restores standing' },
  {
    year: 2024,
    count: 9464,
    period: 'reform',
    note: 'Reform enacted; it covers notices filed from June 19, 2024',
  },
  {
    year: 2025,
    count: 9981,
    display: 'about 10,000',
    period: 'reform',
    note: 'Highest published count. Two counts are published: about 9,981 (Duane Morris) and 10,098 (Zaller Law Group)',
  },
];

// The two published counts for 2025. The bar uses the Duane Morris figure so
// the whole series comes from one source.
export const FILINGS_2025_COUNTS = [
  { value: 'about 9,981', source: 'duane-morris-2024-2025', by: 'Duane Morris' },
  { value: '10,098', source: 'zaller-2025', by: 'Zaller Law Group' },
];

export const FILINGS_SOURCES = ['duane-morris-2006-2023', 'duane-morris-2024-2025', 'zaller-2025'];

// Milestones, oldest first. `key: true` gives the entry a filled marker.
export const MILESTONES = [
  {
    date: '2004',
    key: true,
    title: 'PAGA takes effect',
    body: 'Lets an "aggrieved employee" collect civil penalties for Labor Code violations on behalf of the state, which keeps most of the money. A same-year amendment adds the LWDA notice step and a cure period for some violations.',
  },
  {
    date: '2011',
    title: 'AT&T Mobility v. Concepcion',
    body: 'The U.S. Supreme Court enforces class-action waivers in arbitration agreements. Employers roll out arbitration programs.',
  },
  {
    date: '2014',
    key: true,
    title: 'Iskanian v. CLS Transportation',
    body: 'The California Supreme Court holds that waivers of representative PAGA claims are unenforceable. PAGA claims remain available where class claims have been waived.',
  },
  {
    date: '2016',
    title: 'Online filing and LWDA oversight',
    body: 'Budget legislation moves notices online and adds administrative procedures for the agency.',
  },
  {
    date: '2018',
    title: 'Epic Systems v. Lewis',
    body: 'Class and collective waivers in employment arbitration are upheld, pushing more claims toward PAGA.',
  },
  {
    date: '2022',
    key: true,
    title: 'Viking River Cruises v. Moriana',
    body: 'The Federal Arbitration Act lets employers send the individual PAGA claim to arbitration. Filings fall for the first time in years.',
  },
  {
    date: '2023',
    key: true,
    title: 'Adolph v. Uber Technologies',
    body: 'A plaintiff whose individual claim goes to arbitration still has standing to pursue the non-individual claims in court. Filings rebound.',
  },
  {
    date: 'July 2024',
    key: true,
    title: 'The PAGA reform',
    body: "The Legislature's deal (replacing a repeal measure on the November ballot) narrows standing, caps penalties for employers that comply, adds cure rights and shifts more of the money to employees. It covers notices filed from June 19, 2024.",
  },
  {
    date: 'Nov 2026',
    title: 'First PAGA regulations; Leeper argued',
    body: 'The LWDA adopts regulations on notices, filers and settlements (pending approval). The Supreme Court hears whether "headless" PAGA-only suits can avoid arbitration; a ruling is expected in early 2027.',
  },
];

/* Settlement averages. These four numbers all come from one study and must
   always be shown with the attribution below, next to the numbers. */
export const SETTLEMENT_STUDY = {
  attribution:
    'From a study by Baker & Welsh commissioned by CABIA, an employer-side advocacy group, covering pre-reform cases.',
  sources: ['procopio-baker-welsh'],
  rows: [
    { label: 'Court cases', averageSettlement: '$1,118,777', averagePerEmployee: '$1,264' },
    { label: 'LWDA-resolved', averageSettlement: '$789,936', averagePerEmployee: '$5,673' },
  ],
};

export const SETTLEMENT_CARDS = [
  {
    value: '$55.9M → $517K',
    title: 'Statutory maximum vs. award',
    body: 'Taduran v. Glidewell (2026): the court cut a maximum-penalty demand by more than 99%, and the appeal court affirmed. The plaintiff has petitioned for Supreme Court review.',
    sources: ['brgs-taduran'],
  },
  {
    value: '~$31M',
    title: 'Collected by the state, 2004–2013',
    body: "Penalties paid to the LWDA in PAGA's first decade, averaging about $17,000 per case.",
    sources: ['cela-voice'],
  },
  {
    value: '526 days',
    title: 'Average time to resolve',
    body: 'From notice to resolution, per a Jackson Lewis review of filed notices.',
    sources: ['jackson-lewis'],
  },
];

// What the 2024 reform changed.
export const REFORM_CHANGES = [
  {
    title: 'Penalty caps for compliant employers',
    body: '15% of penalties if reasonable steps were taken before the notice, 30% if taken after it.',
  },
  {
    title: 'Pay-period counting',
    body: 'Lower penalties for weekly pay periods and for wage-statement violations that only follow from another violation.',
  },
  {
    title: 'Standing',
    body: 'The employee must have personally suffered each violation alleged, within the PAGA period.',
  },
  {
    title: 'Cure',
    body: 'Employers with fewer than 100 employees can propose a cure; any employer can cure some wage-statement errors.',
  },
  {
    title: 'Split',
    body: 'Aggrieved employees now keep 35% of penalties, up from 25%; the LWDA keeps 65%.',
  },
];

// Change in notices by industry since the reform.
export const INDUSTRY = {
  period: '12 months to mid-2026',
  filers: 'Over the same period 396 firms filed notices; 20 of them filed half.',
  sources: ['ankura-legal500'],
  rows: [
    { industry: 'Senior living & post-acute care', vsPreReform: '+10.0%', yearOverYear: '+28.4%' },
    { industry: 'Healthcare & medical services', vsPreReform: '+7.7%', yearOverYear: '+16.6%' },
    { industry: 'Education & childcare', vsPreReform: '+5.6%', yearOverYear: '+27.1%' },
    { industry: 'Entertainment, media, recreation', vsPreReform: '−20.6%', yearOverYear: '−1.6%' },
    { industry: 'Transportation, logistics, warehousing', vsPreReform: '−27.4%', yearOverYear: '−18.5%' },
    { industry: 'Landscaping, janitorial, facility services', vsPreReform: '−29.1%', yearOverYear: '−11.6%' },
  ],
};

// What this means for exposure.
export const TAKEAWAYS = [
  {
    title: 'Count pay periods carefully',
    body: 'After the reform, pay frequency, mitigation caps and derivative claims can move a PAGA number by multiples.',
  },
  {
    title: 'Measure violation rates from the records',
    body: 'Courts have reduced penalties that rest on assumed violation rates. Rates measured from time and payroll records give a firmer basis.',
  },
  {
    title: 'Show totals with and without stacking',
    body: 'One penalty per pay period with any violation is one measure; a stacked total is the upper bound. Showing both gives the range.',
  },
];
