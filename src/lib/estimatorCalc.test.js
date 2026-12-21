import {
  MULT, calc, calcAll, scale, summaryText, parseCsv, readTable, guessColumns,
  toDate, toTime, measureTime, measurePay, combine, measure, measurementItems,
  measurementNotes, applyMeasured,
} from './estimatorCalc';
import { ESTIMATOR_DEFAULTS, getDefaultInputs } from './estimatorDefaults';

/* Parity with the mockup -------------------------------------------------------
   Reference numbers below were produced by running the mockup's own script
   (its calc() and summary(), unmodified apart from pinning the clock) in Node
   against a stub DOM holding the mockup's original default input values, with
   "Analysis through" = 2026-12-21 and today = 2026-12-21 12:00 local. */

const TODAY = new Date(2026, 11, 21, 12, 0, 0);

const MOCKUP_DEFAULTS = {
  filing: '2025-06-30', notice: '2025-04-15', end: '2026-12-21',
  hc: '250', turn: '40', rate: '22', spw: '5', hps: '8',
  cMeal: true, mealPct: '10', cRest: true, restPct: '10',
  cOtc: true, otcMin: '5', otcPP: '50', liq: '1', minw: '16.50',
  cWs: true, wsPct: '50', cWt: true, wtPct: '60',
  cExp: false, expAmt: '5', expPP: '50',
  intr: '1', pagaAmt: '100', cap: '1',
};

const REF = {
  low: {
    meal: 392876.0834474105, rest: 392876.0834474105, otc: 327396.73620617535, liq: 245547.55215463153,
    ws: 395989.9041752224, wt: 475200, exp: 0, int: 240350.5117892324, cls: 2470236.871220083,
    pagaShares: [0.4012630607616213, 0.4012630607616213, 0.25, 0.25],
    gross: 2279580.0366029097, any: 0.7983516686451951, net: 1397213.0738567556, tot: 3867449.9450768386,
  },
  base: {
    meal: 785752.166894821, rest: 785752.166894821, otc: 654793.4724123507, liq: 491095.10430926306,
    ws: 791979.8083504448, wt: 950400, exp: 0, int: 480701.0235784648, cls: 4940473.742440166,
    pagaShares: [0.6513215599, 0.6513215599, 0.5, 0.5],
    gross: 4029907.1170861395, any: 0.9696058363523576, net: 1696928.8150149863, tot: 6637402.557455152,
  },
  high: {
    meal: 1178628.2503422315, rest: 1178628.2503422315, otc: 982190.2086185261, liq: 736642.6564638946,
    ws: 1187969.7125256672, wt: 1425600, exp: 0, int: 721051.5353676972, cls: 7410710.613660248,
    pagaShares: [0.8031255956592774, 0.8031255956592774, 0.75, 0.75],
    gross: 5436319.538930205, any: 0.9975775293072179, net: 1745882.6991607544, tot: 9156593.312821003,
  },
};
const REF_COUNTS = { cw: 71432.01517225645, emps: 797.5815651380334, formers: 300, ppP: 17501.223191877707 };

describe('calc: parity with the mockup at its original defaults', () => {
  const out = calcAll(MOCKUP_DEFAULTS, { today: TODAY });

  test.each(['low', 'base', 'high'])('%s case matches per claim and in total', (k) => {
    const r = out[k], ref = REF[k];
    for (const f of ['meal', 'rest', 'otc', 'liq', 'ws', 'wt', 'exp', 'int', 'cls', 'gross', 'any', 'net', 'tot']) {
      expect(r[f]).toBeCloseTo(ref[f], 6);
    }
    expect(r.paga.map((t) => t.n)).toEqual(['Meal periods', 'Rest periods', 'Unpaid wages', 'Wage statements']);
    r.paga.forEach((t, i) => expect(t.s).toBeCloseTo(ref.pagaShares[i], 12));
  });

  test('counts match', () => {
    for (const f of Object.keys(REF_COUNTS)) expect(out.base.counts[f]).toBeCloseTo(REF_COUNTS[f], 6);
  });

  test('scaling is 0.5x / 1x / 1.5x', () => {
    expect(MULT).toEqual([0.5, 1, 1.5]);
    expect(out.low.meal).toBeCloseTo(out.base.meal * 0.5, 6);
    expect(out.high.meal).toBeCloseTo(out.base.meal * 1.5, 6);
    expect(calc(MOCKUP_DEFAULTS, 1, { today: TODAY }).tot).toBeCloseTo(out.base.tot, 9);
  });

  test('PAGA is counted once per pay period, without stacking', () => {
    expect(out.base.net).toBeLessThan(out.base.gross);
    expect(out.base.net).toBeCloseTo(out.base.counts.ppP * out.base.any * 100, 6);
  });

  test('summary text matches the mockup', () => {
    expect(summaryText(MOCKUP_DEFAULTS, out.low, out.base, out.high)).toBe(
      'Preliminary exposure estimate (Glendale Analytics screening tool)\n' +
      'Headcount 250, turnover 40%, rate $22/hr\n' +
      'Filed 2025-06-30; PAGA notice 2025-04-15; through 2026-12-21\n' +
      'Class: $4,940,474 (range $2,470,237 to $7,410,711)\n' +
      'PAGA: $1,696,929 (range $1,397,213 to $1,745,883)\n' +
      'Total: $6,637,403 (range $3,867,450 to $9,156,593)\n' +
      'All rates assumed. Not an expert opinion.'
    );
  });
});

describe('calc: options', () => {
  test('reasonable-steps cap scales PAGA only', () => {
    const full = calc(MOCKUP_DEFAULTS, 1, { today: TODAY });
    const capped = calc({ ...MOCKUP_DEFAULTS, cap: '0.15' }, 1, { today: TODAY });
    expect(capped.net).toBeCloseTo(full.net * 0.15, 6);
    expect(capped.cls).toBeCloseTo(full.cls, 6);
  });

  test('excluding interest and liquidated damages zeroes those lines', () => {
    const r = calc({ ...MOCKUP_DEFAULTS, intr: '0', liq: '0' }, 1, { today: TODAY });
    expect(r.int).toBe(0);
    expect(r.liq).toBe(0);
  });

  test('interest is 10% on wages and expenses, 7% on premiums, from mid-period', () => {
    const r = calc({ ...MOCKUP_DEFAULTS, cExp: true }, 1, { today: TODAY });
    const age = r.counts.cy / 2 + 0.5 / 365.25; // today is noon on the end date
    expect(r.int).toBeCloseTo(((r.otc + r.exp) * 0.1 + (r.meal + r.rest) * 0.07) * age, 4);
  });

  test('measured values stay fixed across low and high', () => {
    const opts = { today: TODAY, measured: ['mealPct', 'mealPP', 'otcMin'], mealPP: 0.42 };
    const { low, base, high } = calcAll(MOCKUP_DEFAULTS, opts);
    expect(low.meal).toBeCloseTo(base.meal, 9);
    expect(high.meal).toBeCloseTo(base.meal, 9);
    expect(low.otc).toBeCloseTo(high.otc, 9);
    expect(low.rest).toBeCloseTo(base.rest * 0.5, 6); // still assumed
    expect(low.paga[0].s).toBe(0.42);
    expect(high.paga[0].s).toBe(0.42);
    // a Set works as well as an array
    expect(calc(MOCKUP_DEFAULTS, 0.5, { ...opts, measured: new Set(opts.measured) }).tot).toBeCloseTo(low.tot, 9);
  });

  test('scale bar geometry', () => {
    expect(scale(50, 100, 200)).toMatchObject({ lo: 21.74, base: 43.48, hi: 86.96 });
    expect(scale(50, 100, 200).max).toBeCloseTo(230, 9);
    expect(scale(0, 0, 0).max).toBe(1);
  });
});

describe('site defaults', () => {
  test('firm-derived values are in place and the rest is carried from the mockup', () => {
    const firm = { hc: '300', rate: '19.60', hps: '7.7', mealPct: '20', restPct: '40', otcMin: '10', expAmt: '2.10' };
    expect(ESTIMATOR_DEFAULTS).toMatchObject(firm);
    for (const k of Object.keys(MOCKUP_DEFAULTS)) {
      if (k in firm || k === 'end') continue;
      expect(ESTIMATOR_DEFAULTS[k]).toBe(MOCKUP_DEFAULTS[k]);
    }
    expect(getDefaultInputs(TODAY).end).toBe('2026-12-21');
  });

  test('base case with the site defaults (pinned clock)', () => {
    const { low, base, high } = calcAll(getDefaultInputs(TODAY), { today: TODAY });
    expect(base.cls).toBeCloseTo(10897256.773913167, 4);
    expect(base.net).toBeCloseTo(2099805.9026245126, 4);
    expect(base.tot).toBeCloseTo(12997062.67653768, 4);
    expect(low.tot).toBeCloseTo(7504547.186317805, 4);
    expect(high.tot).toBeCloseTo(18446031.55510965, 4);
  });
});

/* Reading tables --------------------------------------------------------------- */

describe('parseCsv / readTable / guessColumns', () => {
  test('quoted fields, commas and quotes in quotes, CRLF, BOM', () => {
    const text = '\ufeffEmployee ID,Name,Note\r\n007,"Doe, Jane","said ""hi"""\r\n12,"multi\nline",3.5\r\n';
    expect(parseCsv(text)).toEqual([
      ['Employee ID', 'Name', 'Note'],
      ['007', 'Doe, Jane', 'said "hi"'],
      [12, 'multi\nline', 3.5],
    ]);
  });

  test('empty cells are null, last line without newline is kept, tabs are sniffed', () => {
    expect(parseCsv('a,b,c\n1,,x')).toEqual([['a', 'b', 'c'], [1, null, 'x']]);
    expect(parseCsv('a\tb\tc\n1\t2,5\t3')).toEqual([['a', 'b', 'c'], [1, '2,5', 3]]);
  });

  test('header row is found below a title and blank rows are dropped', () => {
    const t = readTable([['Export'], [null, null], ['Emp ID', 'Date', 'In', null], [1, 'x', 'y', null], [null, null, null, null]]);
    expect(t.head).toEqual(['Emp ID', 'Date', 'In', 'Column 4']);
    expect(t.rows).toEqual([[1, 'x', 'y', null]]);
    expect(() => readTable([[1, 2, 3]])).toThrow('No header row found');
  });

  test('columns are recognised from typical headers', () => {
    expect(guessColumns('t', ['Employee ID', 'Work Date', 'Clock In', 'Meal Out', 'Meal In', 'Clock Out', 'Pay Rate']))
      .toEqual({ emp: 0, date: 1, in: 2, m1s: 3, m1e: 4, m2s: null, m2e: null, out: 5, rate: 6 });
    expect(guessColumns('p', ['Emp No', 'Period End Date', 'Regular Hours', 'OT Hours', 'Rate', 'Meal Premium']))
      .toEqual({ emp: 0, pend: 1, hrs: 2, ot: 3, dt: null, rate: 4, regpay: null, mprem: 5, rprem: null });
  });
});

describe('toDate / toTime', () => {
  test('dates', () => {
    expect(toDate('1/8/2024')).toEqual(new Date(2024, 0, 8));
    expect(toDate('01-08-24')).toEqual(new Date(2024, 0, 8));
    expect(toDate('2024-01-08')).toEqual(new Date(2024, 0, 8));
    expect(toDate(45299)).toEqual(new Date(2024, 0, 8)); // Excel serial
    expect(toDate('')).toBeNull();
    expect(toDate('n/a')).toBeNull();
  });

  test('times', () => {
    const base = new Date(2024, 0, 8);
    expect(toTime('8:00', base)).toBe(new Date(2024, 0, 8, 8, 0).getTime());
    expect(toTime('4:30 PM', base)).toBe(new Date(2024, 0, 8, 16, 30).getTime());
    expect(toTime('12:15 am', base)).toBe(new Date(2024, 0, 8, 0, 15).getTime());
    expect(toTime(0.5, base)).toBe(new Date(2024, 0, 8, 12, 0).getTime()); // Excel day fraction
    expect(toTime('1/9/2024 07:45', null)).toBe(new Date(2024, 0, 9, 7, 45).getTime());
    expect(toTime('8:00', null)).toBeNull();
    expect(toTime('noon', base)).toBeNull();
  });
});

/* Measuring -------------------------------------------------------------------- */

const T_HEAD = ['Employee ID', 'Date', 'Clock In', 'Meal Out', 'Meal In', 'Clock Out'];
const T_ROWS = [
  ['A1', '1/8/2024', '8:00', '12:00', '12:30', '16:30'], // 480 worked, compliant
  ['A1', '1/9/2024', '8:00', null, null, '16:00'], // 480 worked, no meal
  ['B2', '1/8/2024', '8:00 AM', '12:00 PM', '12:20 PM', '4:30 PM'], // 490 worked, short meal
  ['B2', '1/9/2024', '8:00', null, null, '12:00'], // 240 worked, no meal needed
  ['', '1/9/2024', '8:00', null, null, '12:00'], // no employee: skipped
  ['B2', '1/10/2024', 'x', null, null, '12:00'], // unreadable time: skipped
];
const P_HEAD = ['Employee ID', 'Period End', 'Regular Hours', 'Rate', 'Meal Premium'];
const P_ROWS = [
  ['A1', '1/14/2024', 16, 20, 0],
  ['B2', '1/14/2024', 12, 20, '$20.00'], // one premium paid; 10 minutes short of hours worked
];

describe('measuring from records', () => {
  const tc = guessColumns('t', T_HEAD);
  const pc = guessColumns('p', P_HEAD);

  test('time records', () => {
    const T = measureTime(T_ROWS, tc);
    expect(T.n).toBe(4);
    expect(T.bad).toBe(2);
    expect(T.emps).toBe(2);
    expect([T.noMeal, T.short, T.late, T.second]).toEqual([1, 1, 0, 0]);
    expect(T.mealPct).toBe(50);
    expect(T.mealPP).toBe(1);
    expect(T.spw).toBe(2);
    expect(T.hps).toBeCloseTo((480 + 480 + 490 + 240) / 4 / 60, 10);
    expect(T.range).toBe('1/8/2024 to 1/9/2024');
    expect(T.turn).toBeNull(); // under a quarter of a year of data
  });

  test('late meal, second meal and the waiver option', () => {
    const rows = [
      ['C3', '1/8/2024', '6:00', '11:30', '12:00', '14:30'], // meal starts after the fifth hour
      ['C3', '1/9/2024', '6:00', '10:00', '10:30', '17:30'], // 11 hours worked, no second meal
      ['C3', '1/10/2024', '8:00', null, null, '13:45'], // 5.75 hours, no meal
    ];
    const T = measureTime(rows, tc);
    expect([T.noMeal, T.short, T.late, T.second]).toEqual([1, 0, 1, 1]);
    const W = measureTime(rows, tc, { waiv: true });
    expect([W.noMeal, W.short, W.late, W.second]).toEqual([0, 0, 1, 0]);
  });

  test('overnight shifts roll past midnight', () => {
    const T = measureTime([['D4', '1/8/2024', '22:00', '2:00', '2:30', '6:30']], tc);
    expect(T.sh[0].work).toBe(480);
    expect(T.sh[0].v).toBe(0);
  });

  test('payroll records', () => {
    const Pm = measurePay(P_ROWS, pc, P_HEAD);
    expect(Pm.emps).toBe(2);
    expect(Pm.periods).toBe(2);
    expect(Pm.g).toBe(14);
    expect(Pm.rate).toBe(20);
    expect(Pm.mpN).toBe(1); // $20 at $20/hr
    expect(Pm.hpw).toBeCloseTo(28 / 4, 10);
    expect(Pm.range).toBe('1/1/2024 to 1/14/2024');
  });

  test('time and payroll combined net premiums and hours within the pay period', () => {
    const D = measure({ time: { rows: T_ROWS, cols: tc }, pay: { rows: P_ROWS, cols: pc, head: P_HEAD } });
    const C = D.C;
    expect(C.mShifts).toBe(4);
    expect(C.unm).toBe(0);
    expect(C.paidPrem).toBe(1);
    expect(C.mealPct).toBe(25); // 2 violations, 1 premium paid, 4 shifts
    expect(C.mealPP).toBe(0.5);
    expect(C.otcMin).toBeCloseTo(2.5, 8); // 10 unpaid minutes over 4 shifts
    expect(C.otcPP).toBe(50);
    expect(C.anyPP).toBe(100);
    expect(measurementNotes(D)).toEqual({ text: '2 time rows skipped (missing or unreadable times).', error: false });
    expect(measurementItems(D)).toContainEqual(['25.0%', 'shifts with an unpaid meal violation (1 premiums paid against violations)']);
  });

  test('unmatched employees are reported, not netted', () => {
    const T = measureTime(T_ROWS, tc);
    const Pm = measurePay([['Z9', '1/14/2024', 40, 20, 0]], pc, P_HEAD);
    expect(combine(T, Pm)).toBeNull();
    expect(measurementNotes({ T, Pm, C: null }).error).toBe(true);
  });

  test('clear errors when columns cannot be recognised', () => {
    expect(() => measureTime(T_ROWS, { ...tc, in: null })).toThrow('Time records: match Employee ID, Shift start and Shift end.');
    expect(() => measurePay(P_ROWS, { ...pc, hrs: null }, P_HEAD)).toThrow('Payroll: match Employee ID, Period end or pay date, and Regular hours paid.');
    expect(() => measureTime([['A1', '1/8/2024', 'x', null, null, 'y']], tc)).toThrow('no usable shifts');
    expect(() => measurePay([['A1', 'not a date', 8, 20, 0]], pc, P_HEAD)).toThrow('no usable rows');
    expect(() => measure({ time: null, pay: null })).toThrow('Load a file first.');
  });

  test('applying measured values marks them and leaves assumptions alone', () => {
    const inputs = getDefaultInputs(TODAY);
    const D = measure({ time: { rows: T_ROWS, cols: tc }, pay: { rows: P_ROWS, cols: pc, head: P_HEAD } });
    const A = applyMeasured(inputs, D, { whole: true, unpaid: true });
    expect(A.measured).toEqual(['hc', 'spw', 'hps', 'rate', 'mealPct', 'mealPP', 'otcMin', 'otcPP', 'wsPct']);
    expect(A.inputs).toMatchObject({ hc: '7', spw: '2', hps: '7.04', rate: '20', mealPct: '25', otcMin: '2.5', otcPP: '50', wsPct: '100' });
    // headcount = employee-weeks / weeks spanned: 2 / (2 days / 7)
    expect(A.inputs.restPct).toBe(inputs.restPct);
    expect(A.mealPP).toBe(0.5);
    expect(inputs.hc).toBe('300'); // input object not mutated

    const B = applyMeasured(inputs, D, { whole: false, unpaid: true });
    expect(B.measured).not.toContain('hc');

    const r = calcAll(A.inputs, { today: TODAY, measured: A.measured, mealPP: A.mealPP });
    expect(r.low.meal).toBeCloseTo(r.high.meal, 9);
    expect(summaryText(A.inputs, r.low, r.base, r.high, { measured: A.measured, data: D })).toContain(
      'Measured from time and payroll records (1/8/2024 to 1/9/2024): headcount, shifts per week, hours per shift, rate, ' +
      'meal violations, unpaid minutes, unpaid-time pay periods, wage statements; other rates assumed. Not an expert opinion.'
    );
  });

  test('time records only: wage statements follow meal violations when premiums are assumed unpaid', () => {
    const inputs = getDefaultInputs(TODAY);
    const D = measure({ time: { rows: T_ROWS, cols: tc }, pay: null });
    expect(applyMeasured(inputs, D, { whole: true, unpaid: true }).inputs.wsPct).toBe('100');
    expect(applyMeasured(inputs, D, { whole: true, unpaid: false }).inputs.wsPct).toBe(inputs.wsPct);
  });
});
