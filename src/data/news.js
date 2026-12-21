/* ==========================================================================
   PAGA & wage-and-hour news: the data behind the Insights news page.

   This file is plain data. Edit it once a week; no other file needs to change.

   HOW TO ADD A STORY
   1. Copy one of the { ... } blocks in STORIES below (from the opening "{" to
      the closing "},").
   2. Paste it at the TOP of the STORIES list. The page shows stories in the
      order they appear here, so newest goes first.
   3. Fill in the fields:
        id        short unique name, lowercase with dashes (no spaces)
        category  "PAGA" or "Wage & hour" (these become the filter buttons;
                  a new category name automatically gets its own button)
        tag       the kind of item: "Supreme Court", "Regulation", ...
        date      the date as it should be shown, e.g. "Dec 8, 2026"
        title     the headline
        summary   one short paragraph, factual, no opinion
        why       (optional) one sentence on why it matters for a damages model
        counsel   (optional) counsel named in the public source, or the source
        sources   one or more links: { label: "Name shown", url: "https://..." }
        lead      (optional) put  lead: true  on ONE story to feature it at the
                  top of the page. Remove it from the old lead story.
   4. Change NEWS_UPDATED to today's date, written "YYYY-MM-DD".
   5. Keep every piece of text inside "double quotes" and end each line with a
      comma, as the existing entries do.

   Only publish facts, figures and links that come from the linked public
   source. Never name a Glendale Analytics client or matter here.
   ========================================================================== */

// Date of the last update, "YYYY-MM-DD". Shown on the page as "Updated ...".
export const NEWS_UPDATED = '2026-12-21';

// The four figures in the strip at the top of the news page.
export const KEY_FIGURES = [
  { value: "Early 2027", label: "Expected Supreme Court ruling in Leeper v. Shipt" },
  { value: "~849 / month", label: "PAGA notices filed in 2026, a record pace" },
  { value: "$17.40", label: "State minimum wage from Jan 1, 2027" },
  { value: "$72,384", label: "Exempt salary floor from Jan 1, 2027" },
];

// Stories, newest first. Add new stories at the top.
export const STORIES = [
  {
    id: "minimum-wage-2027",
    category: "Wage & hour",
    tag: "Minimum wage",
    date: "Jan 1, 2027",
    title: "State minimum wage rises to $17.40; exempt salary floor to $72,384",
    summary:
      "The automatic inflation adjustment is a 2.99% increase from $16.90. The white-collar exempt minimum moves from $70,304 to $72,384 a year ($1,392 a week). Fast-food workers stay at $20.00 with no scheduled 2027 change; covered health-care workers remain on the SB 525 step schedule toward $25. Many cities set higher local rates on the same date.",
    why: "Damages models spanning 2027 need the new rate and exempt threshold for any minimum-wage, regular-rate or misclassification period.",
    counsel: "Sources: Governor's office; Ogletree Deakins; Holland & Knight.",
    sources: [
      { label: "Governor's announcement", url: "https://www.gov.ca.gov/2026/07/31/governor-newsom-announces-california-will-raise-statewide-minimum-wage/" },
      { label: "Ogletree", url: "https://ogletree.com/insights-resources/blog-posts/californias-minimum-wage-rate-set-to-rise-to-17-40-in-2027/" },
    ],
  },
  {
    id: "new-laws-2027",
    category: "Wage & hour",
    tag: "New laws",
    date: "Dec 17, 2026",
    title: "New California employment laws for 2027: stay-or-pay delay, AI limits, higher penalties",
    summary:
      "AB 1697 pushes the AB 692 stay-or-pay ban to contracts entered on or after January 1, 2027 and widens the bonus exception. SB 947 regulates automated decision systems in discipline and termination starting July 1, 2027. AB 2495 broadens immigration-related retaliation protection under Labor Code §1019 with penalties up to $10,000 per violation. SB 1237 raises the penalty for repeat pay-data report failures to up to $1,000 per employee, starting with the May 12, 2027 filing.",
    counsel: "Summary by Holland & Knight; see also Cooley and Thompson Coburn.",
    sources: [
      { label: "Holland & Knight", url: "https://www.hklaw.com/en/insights/publications/2026/12/a-look-at-new-california-labor-and-employment-laws-for-2027" },
      { label: "Cooley", url: "https://www.cooley.com/news/insight/2026/2026-12-10-california-employment-laws-how-employers-should-prepare" },
    ],
  },
  {
    id: "labor-commissioner-grants-palm-springs",
    category: "Wage & hour",
    tag: "Enforcement",
    date: "Dec 16–17, 2026",
    title: "Labor Commissioner funds local wage-theft prosecutors and recovers $4M+ on Palm Springs projects",
    summary:
      "DIR announced more than $25 million in grants to local prosecutors to investigate wage theft and pursue civil and criminal cases. A day later the Labor Commissioner's Office reported recovering more than $4 million for 86 workers on Palm Springs redevelopment projects under prevailing-wage law.",
    counsel: "Source: California Department of Industrial Relations.",
    sources: [
      { label: "DIR release 2026-100", url: "https://dir.ca.gov/DIRNews/2026/2026-100.html" },
      { label: "DIR release 2026-103", url: "https://dir.ca.gov/DIRNews/2026/2026-103.html" },
    ],
  },
  {
    id: "san-jose-firefighters-overtime",
    category: "Wage & hour",
    tag: "Ninth Circuit",
    date: "Dec 8, 2026",
    title: "San Jose wins Ninth Circuit appeal over firefighters' overtime rate",
    summary:
      "A Ninth Circuit panel found the district court miscalculated the regular rate used to compute overtime owed to San Jose firefighters. A regular-rate case worth reading for the method, though it arises under federal law for a public employer.",
    counsel: "Counsel not identified in the source (Bloomberg Law, paywalled).",
    sources: [
      { label: "Bloomberg Law", url: "https://news.bgov.com/daily-labor-report/san-jose-wins-ninth-circuit-appeal-on-firefighters-overtime-pay" },
    ],
  },
  {
    id: "sorokunov-v-netapp",
    category: "PAGA",
    tag: "Court of Appeal",
    date: "Dec 1, 2026",
    title: "Sorokunov v. NetApp (1st Dist., Div. 4): trial court must review an arbitrator's ruling before it ends a PAGA case",
    summary:
      "After losing his individual wage claims in arbitration, the employee's PAGA case was dismissed. On rehearing, the published part of the opinion says the trial court should have reviewed the arbitrator's decision rather than treating it as off-limits, but affirmed because the employee showed no error in the finding that NetApp's windfall cap was lawful under Labor Code §221. The standing and issue-preclusion analysis is unpublished. The decision becomes final December 31, with a review petition due within 10 days after.",
    counsel: "Counsel not identified in the sources reviewed.",
    sources: [
      { label: "Case summary", url: "https://www.recordinglaw.com/news/california-paga-standing-arbitration-sorokunov/" },
    ],
  },
  {
    id: "settlement-roundup-nov-dec-2026",
    category: "Wage & hour",
    tag: "Settlements",
    date: "Nov–Dec 2026",
    title: "Settlement roundup: recent California class and PAGA deals",
    summary:
      "Cintas Wage and Hour Cases, $4.8M, preliminary approval November 16 (L.A. Superior, coordinated). DataAnnotation, $6.45M, for data annotators paid as contractors. Mechanics Bank, $3.05M, final approval, about $834 average for roughly 2,163 employees. Big Brand Tire / American Tire Depot, $2.3M. California Freight Sales (Sandair), $1.845M, preliminary approval in San Joaquin. PVHR, $1.35M, about $20.97 per workweek on roughly 36,000 workweeks (San Diego). Trader Joe's wage and PAGA settlement, $12.47M.",
    why: "Per-workweek figures give a quick market check against valuations on similar matters.",
    counsel: "Source: OpenClassActions settlement tracker; counsel not listed there.",
    sources: [
      { label: "Week of Dec 14 roundup", url: "https://openclassactions.com/news/class-action-settlements-deadlines-new-lawsuits-week-of-december-14-2026.php" },
      { label: "Cintas", url: "https://openclassactions.com/settlements/paga/cintas-california-wage-paga-class-action-settlement.php" },
      { label: "PVHR", url: "https://openclassactions.com/settlements/paga/gradney-pvhr-california-wage-paga-class-action-settlement.php" },
    ],
  },
  {
    id: "leeper-v-shipt",
    lead: true, // featured at the top of the news page
    category: "PAGA",
    tag: "Supreme Court",
    date: "Nov 3, 2026",
    title: "Leeper v. Shipt argued and submitted: the headless PAGA question is now with the California Supreme Court",
    summary:
      "The Court heard argument on whether every PAGA action must carry an individual claim, or whether a plaintiff bound by an arbitration agreement can sue only for non-individual penalties and stay in court. The Court took the case up on its own motion after the Second District held in December 2024 that a 'headless' action is not possible. Fisher Phillips expects a ruling in early 2027.",
    why: "Decides whether arbitration agreements can push headless PAGA cases out of court; it will reshape exposure and leverage on every PAGA-only matter.",
    counsel:
      "Defendants/appellants Shipt, Inc. and Target Corp.: Theane Evangelis, Gibson, Dunn & Crutcher. Plaintiff Christina Leeper: counsel surnamed Danas per the Daily Journal (firm not confirmed). Amici include Consumer Attorneys of California, CELC, Employers Group, the Flex Association and a retail/Chamber coalition.",
    sources: [
      { label: "Fisher Phillips", url: "https://www.fisherphillips.com/en/insights/insights/california-supreme-court-poised-to-decide-whether-plaintiffs-can-pursue-headless-paga-actions" },
      { label: "Supreme Court docket S289305", url: "https://supreme.courts.ca.gov/case-information/briefs-argued-cases/november-3-2026-oral-argument-cases" },
    ],
  },
  {
    id: "castillo-v-belkorp",
    category: "PAGA",
    tag: "Court of Appeal",
    date: "Nov 2026",
    title: "Castillo v. Belkorp AG (5th Dist.): headless PAGA action survives a motion to compel arbitration",
    summary:
      "A former service technician who signed an arbitration agreement with a class-action waiver sued only for non-individual PAGA penalties. The Fifth District affirmed denial of the employer's motion, holding the agreement and waiver could not be enforced against a PAGA action made up solely of non-individual claims, and that the statute does not require the plaintiff to seek individual penalties. It deepens the split that Leeper will resolve.",
    counsel: "Counsel not identified in the sources reviewed.",
    sources: [
      { label: "Justia opinion", url: "https://law.justia.com/cases/california/court-of-appeal/2026/f090527.html" },
      { label: "CLA Litigation Update", url: "https://calawyers.org/litigation/litigation-update-november-2026/" },
    ],
  },
  {
    id: "lwda-paga-regulations",
    category: "PAGA",
    tag: "Regulation",
    date: "Nov 1, 2026",
    title: "LWDA adopts the first PAGA regulations in the statute's 22-year history; OAL approval still pending",
    summary:
      "The adopted text (modified August 3) requires notices on an LWDA form with facts and theories for each violation the claimant personally suffered, plus a certification after reasonable inquiry. Claims left out of the notice cannot be added to the action or settlement. High-volume filers face cover-letter and personal-certification rules. Settlement submissions must include a valuation methodology and notice to other pending PAGA plaintiffs against the same employer, who get 21 days to comment; the LWDA gets at least 45 days. Employers under 100 employees get a confidential cure path, and any employer may cure §226 wage-statement violations within 33 days.",
    why: "The settlement-submission rule asks for a valuation methodology, which will put more weight on the damages and penalty model behind each settlement.",
    counsel: "Analysis by McDermott Will & Schulte. As of early November, no public record of submission to OAL; LWDA's page still listed the rules as proposed.",
    sources: [
      { label: "McDermott alert", url: "https://www.mcdermottlaw.com/insights/california-lwda-modified-paga-regulations-for-employers/" },
      { label: "LWDA rulemaking page", url: "https://www.labor.ca.gov/resources/paga/rulemaking/" },
    ],
  },
  {
    id: "taduran-v-glidewell",
    category: "PAGA",
    tag: "Court of Appeal",
    date: "Aug 2026",
    title: "Taduran v. James R. Glidewell Dental Ceramics (4th Dist., Div. 3): 99% cut to a $55.9M PAGA demand affirmed",
    summary:
      "The trial court awarded $516,965 against a statutory-maximum demand of about $55.9 million, explaining each reduction by claim (wage statements, rest periods, overtime on 'uptime' and bonus pay). The appeals court held the Labor Code mandates no particular reduction method, so cutting on a per-employee basis rather than per pay period was allowed, and it upheld a 0.70 negative lodestar multiplier on fees. Plaintiff has petitioned for Supreme Court review.",
    why: "Useful benchmark when presenting maximum versus realistic PAGA penalty scenarios.",
    counsel: "Write-up by Ballard Rosenberg Golper & Savitt. Party counsel not named in the source.",
    sources: [
      { label: "BRGS bulletin", url: "https://brgslaw.com/news-and-insights/newsletters/2026/court_-appeal_affirm/" },
    ],
  },
  {
    id: "paga-filings-2026-trend",
    category: "PAGA",
    tag: "Filings",
    date: "2026 trend",
    title: "Two years after reform, PAGA filings are running at a record pace",
    summary:
      "Fisher Phillips reports 2026 is tracking toward the biggest year ever, averaging about 849 LWDA notices a month despite the 2024 reforms. Quinn Emanuel's December update notes that, as of August, no appellate court had yet construed the post-reform definition of 'aggrieved employee,' leaving standing questions open.",
    counsel: "Sources: Fisher Phillips (Sweiss, Low); Quinn Emanuel (Sean Taheri).",
    sources: [
      { label: "Fisher Phillips program", url: "https://www.fisherphillips.com/print/v2/content/53539/paga-two-years-after-the-reforms-of-2024.pdf" },
      { label: "Quinn Emanuel, Dec 2026", url: "https://www.quinnemanuel.com/the-firm/publications/employment-law-practice-update-december-2026/" },
    ],
  },
];

// "What to watch next" timeline, in the order shown on the page.
export const WATCH = [
  { date: "Dec 31, 2026", text: "Sorokunov v. NetApp becomes final; Supreme Court review petition due within 10 days." },
  { date: "Jan 1, 2027", text: "$17.40 minimum wage, $72,384 exempt floor, AB 1697 stay-or-pay rules and most 2027 laws take effect." },
  { date: "Early 2027", text: "Leeper v. Shipt decision on headless PAGA actions." },
  { date: "Pending", text: "OAL review and Secretary of State filing for the LWDA's PAGA regulations; effective date not yet set." },
  { date: "Pending", text: "Supreme Court decision on whether to review Taduran (PAGA penalty reduction method and negative fee multiplier)." },
  { date: "Jul 1, 2027", text: "SB 947 automated-decision-system rules for discipline and termination." },
];

// Shown under the feed. Says where the stories come from.
export const NEWS_NOTE =
  "Compiled from public law-firm alerts, court records, news reports and DIR releases. This page is a snapshot, not a live feed. Summaries are paraphrased; follow each link for the full source. Counsel is listed where the sources name it.";
