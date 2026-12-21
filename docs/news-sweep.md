# Weekly PAGA and wage-and-hour news sweep

These are the instructions for the scheduled weekly run that drafts updates to
the site's news page. The run only ever proposes a change (a pull request);
a person at Glendale Analytics reviews and merges it. Merging to `main`
publishes the site.

## What to cover

California developments from the past 7 days (or since `NEWS_UPDATED` in
`src/data/news.js`, if that is longer ago) that bear on wage-and-hour or PAGA
exposure:

- California Supreme Court and Court of Appeal decisions, grants of review
  and oral arguments; Ninth Circuit and U.S. Supreme Court decisions that
  affect California wage-and-hour or PAGA claims
- LWDA, DIR, DLSE and Labor Commissioner rules, guidance and enforcement
- New or amended statutes, and bills that passed a chamber or were signed
- Rate changes: state and major local minimum wages, exempt salary
  thresholds, industry minimums
- Published PAGA notice counts and other official filing data
- Notable settlements and verdicts with a public source

Skip commentary with no underlying event, marketing pieces, and anything
outside California unless it directly changes California exposure.

## Rules for every story

1. Every story needs at least one link to a primary source: the opinion or
   docket, the agency release, the bill text, the official rate notice, the
   court-approved settlement. A law-firm summary may be a second link, never
   the only one. No primary source, no story.
2. Open every link and confirm it loads and says what the summary says.
   Take every date, figure, case name and party name from the source itself.
   Never write from memory.
3. Neutral wording. Glendale Analytics works for plaintiffs, employers and
   neutrals. Describe what happened and what it changes; do not characterize
   either side. No adjectives such as "abusive", "frivolous", "hit" or
   "win for workers".
4. `summary` is one short factual paragraph. `why` is one sentence on what
   the item changes in a damages or penalty calculation, or is left out.
5. Never name a Glendale Analytics client or matter. You cannot know the
   client list, so list every company and law firm named in the new stories
   in the pull request description, for the reviewer to clear.
6. If two sources disagree on a figure, give both figures and name both
   sources.
7. Do not reproduce more than a short phrase of any source's text.

## What to change

Only `src/data/news.js`. Follow the instructions at the top of that file.

- Add new stories at the top of `STORIES`, newest first.
- Move `lead: true` to a new story only if it is clearly the week's most
  consequential development; otherwise leave the lead where it is.
- Update a story already in the list (instead of adding a second one) when
  the same matter moves forward, and say what changed in the summary.
- Update `KEY_FIGURES` and `WATCH` only where a sourced fact has changed or
  a watched date has passed.
- Remove stories dated more than 120 days ago, unless still flagged `lead`.
- Set `NEWS_UPDATED` to the run date.

If nothing qualifying happened this week, change nothing and open no pull
request.

## Before opening the pull request

Run `CI=true npx react-scripts test --watchAll=false` and fix any failure in
`src/data/news.test.js`.

## The pull request

- Branch: `news/YYYY-MM-DD`. Base: `main`. Title: `News sweep YYYY-MM-DD`.
- Description, in plain language for a non-developer reviewer:
  - each story added, changed or removed, in one line, with its primary link
  - every company and law firm named in new stories (rule 5)
  - anything you were unsure of or could not confirm
- Never merge the pull request and never push to `main`.
