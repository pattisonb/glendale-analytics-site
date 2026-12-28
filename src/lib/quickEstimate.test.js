import { QUICK_DEFAULTS, quickEstimate, roughUsd } from './quickEstimate';
import { calcAll } from './estimatorCalc';
import { ESTIMATOR_DEFAULTS } from './estimatorDefaults';

const TODAY = new Date(2026, 11, 28, 12, 0, 0);
const form = { ...QUICK_DEFAULTS, filing: '2025-06-30' };
const run = (changes) => quickEstimate({ ...form, ...changes }, TODAY);

test('matches the full estimator at the headcount the class size implies', () => {
  const full = calcAll(
    { ...ESTIMATOR_DEFAULTS, hc: '300', filing: '2025-06-30', notice: '2025-06-30', end: '2026-12-28' },
    { today: TODAY }
  );
  const quick = run({ classSize: String(full.base.counts.emps) });
  expect(quick.headcount).toBeCloseTo(300, 6);
  expect(quick.low).toBeCloseTo(full.low.tot, 2);
  expect(quick.base).toBeCloseTo(full.base.tot, 2);
  expect(quick.high).toBeCloseTo(full.high.tot, 2);
});

test('scales directly with class size', () => {
  expect(run({ classSize: '1000' }).base).toBeCloseTo(2 * run({ classSize: '500' }).base, 2);
});

test('class only and PAGA only add up to both', () => {
  expect(run({ scope: 'class' }).base + run({ scope: 'paga' }).base).toBeCloseTo(run({}).base, 2);
});

test.each(['both', 'class', 'paga'])('the breakdown adds up to the total (%s)', (scope) => {
  const r = run({ scope });
  expect(r.parts.reduce((a, p) => a + p.value, 0)).toBeCloseTo(r.base, 2);
  expect(r.low).toBeLessThan(r.base);
  expect(r.base).toBeLessThan(r.high);
});

test('blank, negative and oversized entries stay sane', () => {
  expect(run({ classSize: '' }).base).toBe(0);
  expect(run({ classSize: '-50' }).base).toBe(0);
  expect(run({ mealPct: '400' }).base).toBeCloseTo(run({ mealPct: '100' }).base, 2);
  expect(Number.isFinite(run({ filing: '' }).base)).toBe(true);
});

test('rounds money for display', () => {
  expect(roughUsd(0)).toBe('$0');
  expect(roughUsd(843210)).toBe('$843,000');
  expect(roughUsd(999800)).toBe('$1.0 million');
  expect(roughUsd(6637402)).toBe('$6.6 million');
});
