/* Default inputs for the exposure estimator.
   "firm-derived" = a starting point based on typical figures across matters
   Glendale Analytics has analyzed. "mockup" = carried over unchanged from the
   estimator mockup. Number fields are strings because they feed <input>s. */

import { toYmd } from './estimatorCalc';

export const ESTIMATOR_DEFAULTS = {
  // Case dates
  filing: '2025-06-30', // mockup
  notice: '2025-04-15', // mockup
  end: '', // mockup: filled with today's date at load (see getDefaultInputs)

  // Workforce
  hc: '300', // firm-derived: average non-exempt headcount
  turn: '40', // mockup: annual turnover (%)
  rate: '19.60', // firm-derived: average regular rate ($/hr)
  spw: '5', // mockup: shifts per week
  hps: '7.7', // firm-derived: hours per shift

  // Meal periods
  cMeal: true, // mockup
  mealPct: '20', // firm-derived: shifts with a violation (%)

  // Rest periods
  cRest: true, // mockup
  restPct: '40', // firm-derived: shifts with a violation (%)

  // Off-the-clock / unpaid time
  cOtc: true, // mockup
  otcMin: '10', // firm-derived: unpaid minutes per shift
  otcPP: '50', // mockup: PAGA pay periods affected (%)
  liq: '1', // mockup: liquidated damages at minimum wage ('0' = exclude)
  minw: '16.50', // mockup: average CA minimum wage ($/hr)

  // Wage statements
  cWs: true, // mockup
  wsPct: '50', // mockup: pay periods with an inaccurate statement (%)

  // Waiting time
  cWt: true, // mockup
  wtPct: '60', // mockup: former employees owed wages (%)

  // Business expenses
  cExp: false, // mockup: off by default
  expAmt: '2.10', // firm-derived: unreimbursed $ per workweek
  expPP: '50', // mockup: PAGA pay periods affected (%)

  // Interest and PAGA
  intr: '1', // mockup: include prejudgment interest ('0' = exclude)
  pagaAmt: '100', // mockup: PAGA penalty per pay period ($)
  cap: '1', // mockup: no "reasonable steps" cap ('0.3' = 30%, '0.15' = 15%)
};

/** Defaults with "Analysis through" set to `today` (as the mockup does at load). */
export function getDefaultInputs(today = new Date()) {
  return { ...ESTIMATOR_DEFAULTS, end: toYmd(today) };
}

export default ESTIMATOR_DEFAULTS;
