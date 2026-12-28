/* Quick estimate: a handful of inputs run through the same calculation as the
   full estimator. Everything not asked for comes from ESTIMATOR_DEFAULTS. */

import { calc, calcAll, toYmd } from './estimatorCalc';
import { ESTIMATOR_DEFAULTS } from './estimatorDefaults';

export const QUICK_DEFAULTS = {
  classSize: '500', // example only
  filing: '', // filled with today's date at load
  rate: ESTIMATOR_DEFAULTS.rate,
  mealPct: ESTIMATOR_DEFAULTS.mealPct,
  restPct: ESTIMATOR_DEFAULTS.restPct,
  scope: 'both', // both | class | paga
};

const clamp = (v, max = Infinity) => Math.min(max, Math.max(0, parseFloat(v) || 0));

/* Class size counts everyone employed in the period; the calculation wants the
   average number employed at one time. calc() derives people from headcount as
   headcount x (1 + turnover x years), so this divides that back out. */
export function headcountFor(classSize, inputs, today) {
  const { cy } = calc({ ...inputs, hc: '1' }, 1, { today }).counts;
  return classSize / (1 + (parseFloat(inputs.turn) / 100) * cy);
}

export function quickEstimate(form, today = new Date()) {
  const inputs = {
    ...ESTIMATOR_DEFAULTS,
    filing: form.filing,
    notice: form.filing, // assumes the PAGA notice goes out when the case is filed
    end: toYmd(today),
    rate: clamp(form.rate),
    mealPct: clamp(form.mealPct, 100),
    restPct: clamp(form.restPct, 100),
  };
  inputs.hc = headcountFor(clamp(form.classSize), inputs, today);

  const useClass = form.scope !== 'paga';
  const usePaga = form.scope !== 'class';
  const total = (r) => (useClass ? r.cls : 0) + (usePaga ? r.net : 0);
  const { low, base, high } = calcAll(inputs, { today });

  const parts = [
    ...(useClass
      ? [
          ['Meal and rest premiums', base.meal + base.rest],
          ['Unpaid time and liquidated damages', base.otc + base.liq],
          ['Wage statement and waiting time penalties', base.ws + base.wt],
          ['Prejudgment interest', base.int],
        ]
      : []),
    ...(usePaga ? [['PAGA penalties', base.net]] : []),
  ].map(([label, value]) => ({ label, value }));

  return {
    low: total(low),
    base: total(base),
    high: total(high),
    parts,
    headcount: inputs.hc,
  };
}

/** Rounded on purpose: this is a rough range, not a computed figure. */
export function roughUsd(n) {
  const thousands = Math.round(n / 1000);
  if (thousands >= 1000) return `$${(n / 1e6).toFixed(1)} million`;
  return `$${(thousands * 1000).toLocaleString('en-US')}`;
}
