/* ==========================================================================
   Exposure estimator — pure calculation and measuring logic (no DOM).

   Ported from the estimator mockup. Formulas, statutory constants and the
   0.5x / 1x / 1.5x scaling are kept as written there; do not "tidy" the
   arithmetic without re-running the parity tests in estimatorCalc.test.js.
   ========================================================================== */

export const MULT = [0.5, 1, 1.5];
export const DAY = 864e5;

/* Formatting --------------------------------------------------------------- */

export const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
export const num = (n) => Math.round(n).toLocaleString('en-US');
export const pct = (n) => (n * 100).toFixed(1) + '%';

/* Date helpers ------------------------------------------------------------- */

// 'YYYY-MM-DD' -> local Date; an empty value falls back to `fallback`.
const parseYmd = (v, fallback) => {
  const [y, m, d] = (v || '').split('-').map(Number);
  return y ? new Date(y, m - 1, d) : new Date(fallback);
};
const addY = (d, n) => {
  const x = new Date(d);
  x.setFullYear(x.getFullYear() + n);
  return x;
};
const yrs = (a, b) => Math.max(0, (b - a) / (365.25 * 864e5));

export const toYmd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const hasId = (measured, id) => {
  if (!measured) return false;
  return Array.isArray(measured) ? measured.includes(id) : measured.has(id);
};

/* Exposure calculation ----------------------------------------------------- */

/**
 * One scenario.
 * @param {object} inputs  field values keyed as in estimatorDefaults.js
 *                         (numbers may be strings, as they come from inputs)
 * @param {number} m       multiplier applied to every assumed rate (0.5, 1, 1.5)
 * @param {object} [opts]
 * @param {Set|string[]} [opts.measured] ids whose values were measured from
 *                         data; these are not scaled by `m`
 * @param {number} [opts.mealPP] measured share of pay periods with a meal
 *                         violation, used when `measured` contains 'mealPP'
 * @param {Date} [opts.today] clock used for interest ageing (default: now)
 */
export function calc(inputs, m, opts = {}) {
  const { measured, mealPP } = opts;
  const today = opts.today || new Date();
  const val = (i) => parseFloat(inputs[i]) || 0;
  const on = (i) => !!inputs[i];
  const meas = (id) => hasId(measured, id);

  const H = val('hc'), T = val('turn') / 100, R = val('rate'), S = val('spw'), L = val('hps');
  const F = parseYmd(inputs.filing, today), N = parseYmd(inputs.notice, today), E = parseYmd(inputs.end, today);
  const p = (x, id) => Math.min(1, (x / 100) * (meas(id) ? 1 : m));
  const cy = yrs(addY(F, -4), E), cw = H * cy * 52.18;
  const age = cy / 2 + yrs(E, today), intOn = String(inputs.intr) === '1';
  const r = {};
  // class
  r.meal = on('cMeal') ? cw * S * p(val('mealPct'), 'mealPct') * R : 0;
  r.rest = on('cRest') ? cw * S * p(val('restPct'), 'restPct') * R : 0;
  const otcH = on('cOtc') ? (cw * S * val('otcMin') * (meas('otcMin') ? 1 : m)) / 60 : 0;
  r.otc = otcH * R;
  r.liq = String(inputs.liq) === '1' ? otcH * val('minw') : 0;
  const y1 = yrs(addY(F, -1), E), e226 = H * (1 + T * y1), pp = e226 ? (H * y1 * 26) / e226 : 0;
  r.ws = on('cWs') ? e226 * Math.min(4000, 50 + 100 * Math.max(0, pp - 1)) * p(val('wsPct'), 'wsPct') : 0;
  const formers = H * T * Math.min(3, yrs(addY(F, -3), E));
  r.wt = on('cWt') ? formers * p(val('wtPct'), 'wtPct') * R * L * 30 : 0;
  r.exp = on('cExp') ? cw * val('expAmt') * m : 0;
  r.int = intOn ? ((r.otc + r.exp) * 0.10 + (r.meal + r.rest) * 0.07) * age : 0;
  r.cls = r.meal + r.rest + r.otc + r.liq + r.ws + r.wt + r.exp + r.int;
  // PAGA
  const py = yrs(addY(N, -1), E), ppP = (H * py * 52.18) / 2, sh = 2 * S;
  const amt = val('pagaAmt') * parseFloat(inputs.cap);
  const sp = (x) => 1 - Math.pow(1 - x, sh);
  const types = [
    ['Meal periods', 'cMeal', meas('mealPP') ? mealPP : sp(p(val('mealPct'), 'mealPct'))],
    ['Rest periods', 'cRest', sp(p(val('restPct'), 'restPct'))],
    ['Unpaid wages', 'cOtc', p(val('otcPP'), 'otcPP')],
    ['Wage statements', 'cWs', p(val('wsPct'), 'wsPct')],
    ['Business expenses', 'cExp', p(val('expPP'), 'expPP')],
  ].filter((t) => on(t[1]));
  r.paga = types.map(([n, , s]) => ({ n, s, v: ppP * s * amt }));
  r.gross = r.paga.reduce((a, b) => a + b.v, 0);
  const any = 1 - r.paga.reduce((a, b) => a * (1 - b.s), 1);
  r.net = ppP * any * amt;
  r.any = any;
  r.tot = r.cls + r.net;
  r.counts = { cw, emps: H * (1 + T * cy), formers, ppP, cy, py };
  return r;
}

/** Low / base / high scenarios: `{ low, base, high }`. */
export function calcAll(inputs, opts = {}) {
  const [low, base, high] = MULT.map((m) => calc(inputs, m, opts));
  return { low, base, high };
}

/**
 * Geometry of the low/base/high range bar. Positions are percentages (0-100)
 * of an axis that runs from $0 to `max` (the high case plus 15%).
 */
export function scale(lo, base, hi) {
  const max = hi * 1.15 || 1;
  const pos = (v) => +((v / max) * 100).toFixed(2);
  return { max, lo: pos(lo), base: pos(base), hi: pos(hi) };
}

const MEASURED_LABELS = {
  hc: 'headcount', turn: 'turnover', spw: 'shifts per week', hps: 'hours per shift', rate: 'rate',
  mealPct: 'meal violations', wsPct: 'wage statements', wtPct: 'waiting time', otcMin: 'unpaid minutes',
  otcPP: 'unpaid-time pay periods',
};

/**
 * Plain-text summary for "Copy summary".
 * @param {object} inputs
 * @param {object} lo    result of calc(inputs, 0.5, ...)
 * @param {object} b     result of calc(inputs, 1, ...)
 * @param {object} hi    result of calc(inputs, 1.5, ...)
 * @param {object} [opts]
 * @param {Set|string[]} [opts.measured] measured ids, in the order applied
 * @param {object} [opts.data] last measurement: `{ T, Pm, range }`
 */
export function summaryText(inputs, lo, b, hi, opts = {}) {
  const val = (i) => parseFloat(inputs[i]) || 0;
  const ids = opts.measured ? [...opts.measured] : [];
  const data = opts.data || {};
  const tail = ids.length
    ? 'Measured from ' +
      (data.T && data.Pm ? 'time and payroll records' : data.T ? 'time records' : 'payroll records') +
      ' (' + data.range + '): ' +
      ids.filter((i) => i !== 'mealPP').map((i) => MEASURED_LABELS[i]).join(', ') +
      '; other rates assumed.'
    : 'All rates assumed.';
  return `Preliminary exposure estimate (Glendale Analytics screening tool)
Headcount ${val('hc')}, turnover ${val('turn')}%, rate $${val('rate')}/hr
Filed ${inputs.filing}; PAGA notice ${inputs.notice}; through ${inputs.end}
Class: ${usd(b.cls)} (range ${usd(lo.cls)} to ${usd(hi.cls)})
PAGA: ${usd(b.net)} (range ${usd(lo.net)} to ${usd(hi.net)})
Total: ${usd(b.tot)} (range ${usd(lo.tot)} to ${usd(hi.tot)})
${tail} Not an expert opinion.`;
}

/* ==========================================================================
   Start from data: reading tables and recognising columns
   ========================================================================== */

// kind 't' = time records (one row per shift); 'p' = payroll (one row per
// employee per pay period). `cols` order matters: earlier patterns claim a
// header first. Each entry: [key, label, header pattern].
export const SRC = {
  t: {
    cols: [
      ['m2s', 'Meal 2 start', /(meal|lunch|break) ?2.*(out|start)|second.*(out|start)/i],
      ['m2e', 'Meal 2 end', /(meal|lunch|break) ?2.*(in|end)|second.*(in|end)/i],
      ['m1s', 'Meal start', /(meal|lunch|break).*(out|start)/i],
      ['m1e', 'Meal end', /(meal|lunch|break).*(in|end|return)/i],
      ['emp', 'Employee ID', /emp.*(id|no|num|#)|^id$|badge|employee|\bee ?(id|#|no|num)|file ?(#|no)|^ee$|^name$/i],
      ['date', 'Date', /date|^day$|work ?day/i],
      ['rate', 'Hourly rate', /rate|wage/i],
      ['in', 'Shift start (in)', /(clock|time|punch|shift) ?in|^in$|start|first punch/i],
      ['out', 'Shift end (out)', /(clock|time|punch|shift) ?out|^out$|end|last punch/i],
    ],
    order: ['emp', 'date', 'in', 'm1s', 'm1e', 'm2s', 'm2e', 'out', 'rate'],
    need: { emp: 1, in: 1, out: 1 },
  },
  p: {
    cols: [
      ['mprem', 'Meal premiums ($ or hours)', /meal.*(prem|penal|pay)|meal ?period|missed meal/i],
      ['rprem', 'Rest premiums ($ or hours)', /rest.*(prem|penal|pay)|rest ?period|missed rest/i],
      ['dt', 'Double-time hours', /double|^dt|d\.t\./i],
      ['ot', 'Overtime hours', /(ot|overtime|o\.t\.).*(h|hrs|hours)|^ot$|^overtime$/i],
      ['regpay', 'Regular earnings ($)', /reg.*(pay|earn|amount|\$|wage)/i],
      ['rate', 'Hourly rate', /rate/i],
      ['pend', 'Period end or pay date', /period ?end|end ?date|pp ?end|week ?end|pay ?period|pay ?date|check ?date|date/i],
      ['emp', 'Employee ID', /emp.*(id|no|num|#)|^id$|badge|employee|\bee ?(id|#|no|num)|file ?(#|no)|^ee$|^name$/i],
      ['hrs', 'Regular hours paid', /reg.*(h|hrs|hours)|hours|hrs/i],
    ],
    order: ['emp', 'pend', 'hrs', 'ot', 'dt', 'rate', 'regpay', 'mprem', 'rprem'],
    need: { emp: 1, pend: 1, hrs: 1 },
  },
};

/**
 * Parse delimited text into an array of rows (arrays of cells).
 * Handles quoted fields, doubled quotes, delimiters and line breaks inside
 * quotes, CRLF / CR / LF, and a UTF-8 byte-order mark. Plain decimal numbers
 * become numbers (as a spreadsheet reader would return them); empty cells
 * become null. The delimiter is a tab when the first line has more tabs than
 * commas, otherwise a comma.
 */
export function parseCsv(text, delimiter) {
  let s = String(text == null ? '' : text);
  if (s.charCodeAt(0) === 0xfeff) s = s.slice(1);
  let delim = delimiter;
  if (!delim) {
    const first = s.split(/\r\n|\r|\n/, 1)[0] || '';
    delim = (first.match(/\t/g) || []).length > (first.match(/,/g) || []).length ? '\t' : ',';
  }
  const cell = (raw, quoted) => {
    if (quoted) return raw;
    const t = raw.trim();
    if (t === '') return null;
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) && !/^-?0\d/.test(t) ? Number(t) : t;
  };
  const rows = [];
  let row = [], cur = '', inQ = false, wasQ = false;
  const endCell = () => { row.push(cell(cur, wasQ)); cur = ''; wasQ = false; };
  const endRow = () => { endCell(); rows.push(row); row = []; };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQ) {
      if (ch === '"') {
        if (s[i + 1] === '"') { cur += '"'; i++; } else inQ = false;
      } else cur += ch;
    } else if (ch === '"' && cur.trim() === '') {
      inQ = true; wasQ = true; cur = '';
    } else if (ch === delim) {
      endCell();
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      endRow();
    } else cur += ch;
  }
  if (cur !== '' || wasQ || row.length) endRow();
  return rows;
}

/**
 * Split a raw sheet (array of arrays) into `{ head, rows }`. The header is
 * the first row with at least three text cells; blank rows are dropped.
 * Throws when no header row is found.
 */
export function readTable(all) {
  const hi = all.findIndex((r) => r.filter((c) => typeof c === 'string' && c.trim()).length >= 3);
  if (hi < 0) throw new Error('No header row found in the first sheet.');
  const head = all[hi].map((c, i) => (c == null || c === '' ? `Column ${i + 1}` : String(c).trim()));
  const rows = all.slice(hi + 1).filter((r) => r.some((c) => c != null && c !== ''));
  return { head, rows };
}

/**
 * Guess which header is which field. Returns `{ key: columnIndex | null }`
 * for every key in `SRC[kind].order`.
 */
export function guessColumns(kind, head) {
  const S = SRC[kind], used = new Set(), g = {};
  for (const [key, , re] of S.cols) {
    const i = head.findIndex((h, j) => !used.has(j) && re.test(h));
    if (i >= 0) { g[key] = i; used.add(i); }
  }
  const out = {};
  for (const key of S.order) out[key] = g[key] == null ? null : g[key];
  return out;
}

/* ==========================================================================
   Start from data: measuring
   ========================================================================== */

const norm = (s) => (s == null ? '' : String(s).trim().toUpperCase().replace(/^0+(?=\d)/, ''));
const nv = (x) => {
  if (x == null || x === '') return 0;
  const n = typeof x === 'number' ? x : parseFloat(String(x).replace(/[$,()]/g, ''));
  return isFinite(n) ? n : 0;
};

/** Cell -> local Date (midnight). Accepts Excel serials, m/d/y, m-d-y, y-m-d. */
export function toDate(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') {
    const d = new Date(Math.round((Math.floor(v) - 25569) * DAY));
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  }
  const s = String(v).trim();
  let m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (m) { let y = +m[3]; if (y < 100) y += 2000; return new Date(y, m[1] - 1, +m[2]); }
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(+m[1], m[2] - 1, +m[3]);
  return null;
}

/**
 * Cell -> epoch milliseconds. Accepts Excel day fractions (needs `base`),
 * Excel date-time serials, and "h:mm[:ss] [am|pm]" text with or without a
 * leading date. `base` is the shift's date (a Date) when the cell has none.
 */
export function toTime(v, base) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') {
    if (v < 1) return base ? base.getTime() + Math.round(v * 1440) * 6e4 : null;
    const d = new Date(Math.round((v - 25569) * 1440) * 6e4);
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()).getTime();
  }
  const s = String(v).trim(), m = s.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap])?\.?m?\.?$/i);
  if (!m) return null;
  let h = +m[1];
  if (m[3]) { h = h % 12; if (/p/i.test(m[3])) h += 12; }
  const b = (s.length > 8 && toDate(s)) || base;
  if (!b) return null;
  return b.getTime() + (h * 60 + +m[2]) * 6e4;
}

const dayIdx = (t) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
const fmtD = (d) => { const x = new Date(d * DAY); return `${x.getUTCMonth() + 1}/${x.getUTCDate()}/${x.getUTCFullYear()}`; };
const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

/**
 * Measure time records.
 * @param {Array[]} rows  data rows (arrays of cells), one per shift
 * @param {object} c      column indexes: { emp, date, in, m1s, m1e, m2s, m2e, out, rate } (null = none)
 * @param {object} [opts]
 * @param {boolean} [opts.waiv] treat shifts of 6 hours or less without a
 *        meal, and second meals on shifts of 12 hours or less, as waived
 */
export function measureTime(rows, c, opts = {}) {
  if (c.emp == null || c.in == null || c.out == null) throw new Error('Time records: match Employee ID, Shift start and Shift end.');
  const waiv = !!opts.waiv;
  const T = { sh: [], bad: 0, noMeal: 0, short: 0, late: 0, second: 0, rateSum: 0, rateH: 0 };
  for (const r of rows) {
    const emp = norm(r[c.emp]);
    if (!emp) { T.bad++; continue; }
    const base = c.date != null ? toDate(r[c.date]) : null;
    const tin = toTime(r[c.in], base);
    let tout = toTime(r[c.out], base);
    if (tin == null || tout == null) { T.bad++; continue; }
    const b0 = base || new Date(new Date(tin).setHours(0, 0, 0, 0));
    if (tout <= tin) tout += DAY;
    const fix = (t) => (t == null ? null : t < tin ? t + DAY : t);
    const mp = (a, z) => {
      const s = fix(c[a] != null ? toTime(r[c[a]], b0) : null), e = fix(c[z] != null ? toTime(r[c[z]], b0) : null);
      return s != null && e != null && e > s ? [s, e] : null;
    };
    const m1 = mp('m1s', 'm1e'), m2 = mp('m2s', 'm2e'), md = (x) => (x ? (x[1] - x[0]) / 6e4 : 0);
    const work = (tout - tin) / 6e4 - md(m1) - md(m2);
    if (work <= 0 || work > 1440) { T.bad++; continue; }
    let v = 0;
    if (work > (waiv ? 360 : 300)) {
      if (!m1) { v = 1; T.noMeal++; } else if (md(m1) < 30) { v = 1; T.short++; } else if ((m1[0] - tin) / 6e4 > 300) { v = 1; T.late++; }
    }
    if (!v && work > 600 && !(waiv && work <= 720 && m1)) { if (!m2 || md(m2) < 30) { v = 1; T.second++; } }
    T.sh.push({ emp, d: dayIdx(tin), v, work });
    if (c.rate != null) { const x = nv(r[c.rate]); if (x > 0 && x < 500) { T.rateSum += x * work; T.rateH += work; } }
  }
  if (!T.sh.length) throw new Error('Time records: no usable shifts. Check the column matches and the date and time formats.');
  const wk = new Set(), pp = new Map(), last = new Map();
  let minD = Infinity, maxD = -Infinity, viol = 0, mins = 0;
  for (const s of T.sh) {
    const w = Math.floor((s.d + 3) / 7), key = s.emp + '|' + Math.floor(w / 2);
    wk.add(s.emp + '|' + w);
    pp.set(key, (pp.get(key) || 0) | s.v);
    last.set(s.emp, Math.max(last.get(s.emp) ?? -Infinity, s.d));
    minD = Math.min(minD, s.d); maxD = Math.max(maxD, s.d); viol += s.v; mins += s.work;
  }
  const span = maxD - minD + 1, years = span / 365.25, hc = wk.size / (span / 7), n = T.sh.length;
  let ppV = 0;
  for (const x of pp.values()) ppV += x;
  const empV = new Set(T.sh.filter((s) => s.v).map((s) => s.emp));
  let sep = 0, sepV = 0;
  const sepSet = new Set();
  for (const [e, d] of last) if (d < maxD - 30) { sep++; sepSet.add(e); if (empV.has(e)) sepV++; }
  Object.assign(T, {
    emps: last.size, n, wk: wk.size, hc, turn: years >= 0.25 ? (sep / hc / years) * 100 : null, spw: n / wk.size, hps: mins / n / 60,
    mealPct: (viol / n) * 100, mealPP: ppV / pp.size, wtPct: sep ? (sepV / sep) * 100 : null, rate: T.rateH ? T.rateSum / T.rateH : null,
    range: `${fmtD(minD)} to ${fmtD(maxD)}`, sepSet,
  });
  return T;
}

/**
 * Measure payroll records.
 * @param {Array[]} rows  data rows, one per employee per pay period
 * @param {object} c      column indexes: { emp, pend, hrs, ot, dt, rate, regpay, mprem, rprem } (null = none)
 * @param {string[]} head header labels (used to tell premium hours from premium dollars)
 * @param {object} [opts]
 * @param {number} [opts.lag] days from period end to the payroll date
 */
export function measurePay(rows, c, head, opts = {}) {
  if (c.emp == null || c.pend == null || c.hrs == null) throw new Error('Payroll: match Employee ID, Period end or pay date, and Regular hours paid.');
  const lag = parseFloat(opts.lag) || 0, P = new Map();
  let bad = 0;
  for (const r of rows) {
    const emp = norm(r[c.emp]), pe = toDate(r[c.pend]);
    if (!emp || !pe) { bad++; continue; }
    const d = dayIdx(pe.getTime()) - lag, regH = nv(r[c.hrs]);
    let rate = c.rate != null ? nv(r[c.rate]) : 0;
    if (!(rate > 0) && c.regpay != null && regH > 0) rate = nv(r[c.regpay]) / regH;
    const key = emp + '|' + d, x = P.get(key) || { emp, d, hrs: 0, mp: 0, rp: 0, rS: 0, rH: 0, pH: 0, v: 0, n: 0 };
    x.hrs += regH + (c.ot != null ? nv(r[c.ot]) : 0) + (c.dt != null ? nv(r[c.dt]) : 0);
    x.mp += c.mprem != null ? nv(r[c.mprem]) : 0;
    x.rp += c.rprem != null ? nv(r[c.rprem]) : 0;
    if (rate > 0 && rate < 500) { const w = Math.max(regH, 0.01); x.rS += rate * w; x.rH += w; }
    P.set(key, x);
  }
  if (!P.size) throw new Error('Payroll: no usable rows. Check the column matches and the date format.');
  const byE = new Map();
  for (const x of P.values()) { if (!byE.has(x.emp)) byE.set(x.emp, []); byE.get(x.emp).push(x); }
  const gaps = [];
  let rS = 0, rH = 0;
  const eRate = new Map(), eGap = new Map();
  for (const [e, a] of byE) {
    a.sort((x, y) => x.d - y.d);
    const g = [];
    for (let i = 1; i < a.length; i++) { const z = a[i].d - a[i - 1].d; if (z >= 5 && z <= 20) g.push(z); }
    if (g.length) { eGap.set(e, median(g)); gaps.push(...g); }
    const s = a.reduce((t, x) => t + x.rS, 0), h = a.reduce((t, x) => t + x.rH, 0);
    if (h) eRate.set(e, s / h);
    rS += s; rH += h;
  }
  const g = median(gaps) || 14, rate = rH ? rS / rH : null;
  const hours = (h) => c[h] != null && /h(ou)?rs?\b|hours/i.test(head[c[h]]);
  const mH = hours('mprem'), rHrs = hours('rprem');
  let mpN = 0, rpN = 0, minD = Infinity, maxD = -Infinity;
  for (const x of P.values()) {
    const rt = eRate.get(x.emp) || rate || 1;
    x.mpN = Math.round(mH ? x.mp : x.mp / rt);
    x.rpN = Math.round(rHrs ? x.rp : x.rp / rt);
    mpN += x.mpN; rpN += x.rpN;
    minD = Math.min(minD, x.d); maxD = Math.max(maxD, x.d);
  }
  const spanD = maxD - minD + g, wkN = (P.size * g) / 7, hc = wkN / (spanD / 7);
  let sep = 0;
  for (const [, a] of byE) if (a[a.length - 1].d < maxD - 30) sep++;
  const hrsPaid = [...P.values()].reduce((t, x) => t + x.hrs, 0);
  return {
    P, byE, eGap, g, rate, bad, emps: byE.size, periods: P.size, hc, turn: spanD >= 91 ? (sep / hc / (spanD / 365.25)) * 100 : null,
    hpw: hrsPaid / wkN, mpN, rpN, range: `${fmtD(minD - g + 1)} to ${fmtD(maxD)}`,
  };
}

/**
 * Match shifts to pay periods employee by employee and net premiums paid and
 * hours paid within each period. Returns null when no shift matches.
 * Note: accumulates matched hours and violations onto the period objects in
 * `Pm.P`, so pass freshly measured `T` and `Pm` each time.
 */
export function combine(T, Pm) {
  const dig = (e) => { const d = e.replace(/\D/g, '').replace(/^0+(?=\d)/, ''); return d || e; };
  const tE = [...new Set(T.sh.map((s) => s.emp))], exact = tE.filter((e) => Pm.byE.has(e)).length;
  let kf = (e) => e, byE = Pm.byE, eGap = Pm.eGap, byDigits = false;
  if (exact < tE.length / 2) {
    const alt = tE.filter((e) => [...Pm.byE.keys()].some((p) => dig(p) === dig(e))).length;
    if (alt > exact) {
      byDigits = true; kf = dig; byE = new Map(); eGap = new Map();
      for (const [e, a] of Pm.byE) {
        const k = dig(e);
        byE.set(k, (byE.get(k) || []).concat(a).sort((x, y) => x.d - y.d));
        if (Pm.eGap.has(e)) eGap.set(k, Pm.eGap.get(e));
      }
    }
  }
  const sh = new Map();
  for (const s of T.sh) { const k = kf(s.emp); if (!sh.has(k)) sh.set(k, []); sh.get(k).push(s); }
  let mShifts = 0, unm = 0;
  for (const [e, a] of sh) {
    const per = byE.get(e);
    if (!per) { unm += a.length; continue; }
    const ge = eGap.get(e) || Pm.g;
    a.sort((x, y) => x.d - y.d);
    let j = 0;
    for (const s of a) {
      while (j < per.length && per[j].d < s.d) j++;
      if (j < per.length && per[j].d - s.d < ge) { const x = per[j]; x.pH += s.work / 60; x.v += s.v; x.n++; mShifts++; } else unm++;
    }
  }
  if (!mShifts) return null;
  let per = 0, uMin = 0, shortP = 0, uV = 0, uVP = 0, anyP = 0, paidPrem = 0;
  const empU = new Set();
  for (const x of Pm.P.values()) {
    if (!x.n) continue;
    per++;
    const shortH = Math.max(0, x.pH - x.hrs), isShort = shortH > 0.1, u = Math.max(0, x.v - x.mpN);
    paidPrem += Math.min(x.v, x.mpN);
    if (isShort) { shortP++; uMin += shortH * 60; }
    uV += u;
    if (u) uVP++;
    if (u || isShort) { anyP++; empU.add(kf(x.emp)); }
  }
  const k = 14 / Pm.g, bi = (s) => 1 - Math.pow(1 - s, k);
  let sepM = 0, sepU = 0;
  for (const e0 of T.sepSet) { const e = kf(e0); if (byE.has(e)) { sepM++; if (empU.has(e)) sepU++; } }
  return {
    mShifts, unm, per, mealPct: (uV / mShifts) * 100, mealPP: bi(uVP / per), otcMin: uMin / mShifts, otcPP: bi(shortP / per) * 100,
    anyPP: bi(anyP / per) * 100, wtPct: sepM ? (sepU / sepM) * 100 : null, paidPrem, shortP, byDigits,
  };
}

/**
 * Run the measurement for whichever files are loaded.
 * @param {object} args
 * @param {{rows:Array[], cols:object}|null} args.time
 * @param {{rows:Array[], cols:object, head:string[]}|null} args.pay
 * @param {boolean} [args.waiv]
 * @param {number} [args.lag]
 * @returns {{T:object|null, Pm:object|null, C:object|null, range:string}}
 */
export function measure({ time, pay, waiv, lag }) {
  if (!time && !pay) throw new Error('Load a file first.');
  const T = time ? measureTime(time.rows, time.cols, { waiv }) : null;
  const Pm = pay ? measurePay(pay.rows, pay.cols, pay.head, { lag }) : null;
  const C = T && Pm ? combine(T, Pm) : null;
  return { T, Pm, C, range: T ? T.range : Pm.range };
}

/** Display rows for a measurement: an array of `[value, label]` strings. */
export function measurementItems({ T, Pm, C }) {
  const f1 = (x) => (x == null ? 'n/a' : x.toFixed(1)), pc = (x) => (x == null ? 'n/a' : x.toFixed(1) + '%'), items = [];
  if (T) items.push(
    [T.emps.toLocaleString(), 'employees in time records'], [T.n.toLocaleString(), `shifts (${T.range})`],
    [Math.round(T.hc).toLocaleString(), 'average weekly headcount'], [pc(T.turn), 'annual turnover'],
    [f1(T.spw), 'shifts per week'], [T.hps.toFixed(2), 'hours per shift'],
    [pc(T.mealPct), `shifts with a meal violation (${T.noMeal.toLocaleString()} no meal, ${T.short.toLocaleString()} short, ${T.late.toLocaleString()} late, ${T.second.toLocaleString()} second meal)`],
    [pc(T.mealPP * 100), 'pay periods with a meal violation']);
  if (Pm) items.push(
    [Pm.emps.toLocaleString(), `employees in payroll (${Pm.range})`], [Pm.periods.toLocaleString(), `employee pay periods (${Math.round(Pm.g)}-day periods)`],
    [Pm.rate == null ? 'n/a' : '$' + Pm.rate.toFixed(2), 'average hourly rate'], [f1(Pm.hpw), 'hours paid per workweek'],
    [Pm.mpN.toLocaleString(), 'meal premiums paid'], [Pm.rpN.toLocaleString(), 'rest premiums paid']);
  if (!T && Pm) items.push([Math.round(Pm.hc).toLocaleString(), 'average weekly headcount'], [pc(Pm.turn), 'annual turnover']);
  if (C) items.push(
    [pc((C.mShifts / T.n) * 100), `of shifts matched to a pay period (${C.per.toLocaleString()} periods)`],
    [pc(C.mealPct), `shifts with an unpaid meal violation (${C.paidPrem.toLocaleString()} premiums paid against violations)`],
    [pc(C.mealPP * 100), 'pay periods with an unpaid meal violation'],
    [C.otcMin.toFixed(1), 'unpaid minutes per shift (hours worked over hours paid)'],
    [pc(C.otcPP), 'pay periods with unpaid time'], [pc(C.anyPP), 'pay periods with any unpaid wages'],
    [pc(C.wtPct), 'separated employees with unpaid wages']);
  return items;
}

/** Status line for a measurement: `{ text, error }`. */
export function measurementNotes({ T, Pm, C }) {
  const notes = [];
  if (T && T.bad) notes.push(`${T.bad.toLocaleString()} time rows skipped (missing or unreadable times)`);
  if (Pm && Pm.bad) notes.push(`${Pm.bad.toLocaleString()} payroll rows skipped`);
  if (T && Pm && !C) notes.push('no shifts matched a pay period: check that employee IDs agree and the date offset is right');
  if (C && C.byDigits) notes.push('employee IDs differ between the files, so they were matched on their digits; spot-check a few');
  if (C && C.unm) notes.push(`${C.unm.toLocaleString()} shifts had no matching pay period and are left out of the unpaid-wage rates`);
  return { text: notes.length ? notes.join('; ') + '.' : 'All rows used.', error: !!(T && Pm && !C) };
}

/**
 * "Use these values": put measured values into the inputs.
 * @param {object} inputs  current inputs
 * @param {{T:object|null, Pm:object|null, C:object|null}} data  result of measure()
 * @param {object} [opts]
 * @param {boolean} [opts.whole]  data covers the whole workforce (use it for headcount and turnover)
 * @param {boolean} [opts.unpaid] without payroll, assume meal premiums were not paid
 * @returns {{inputs:object, measured:string[], mealPP:number|null}} new inputs,
 *          the ids now marked measured (in order; may include 'mealPP'), and
 *          the measured pay-period meal share
 */
export function applyMeasured(inputs, data, opts = {}) {
  const next = { ...inputs }, measured = [];
  let mealPP = null;
  const mark = (id) => { if (!measured.includes(id)) measured.push(id); };
  const setM = (id, v) => { if (v == null || !isFinite(v)) return; next[id] = String(+v.toFixed(2)); mark(id); };
  const { T, Pm, C } = data, W = T || Pm;
  if (opts.whole) { setM('hc', W.hc); setM('turn', W.turn); }
  if (T) { setM('spw', T.spw); setM('hps', T.hps); }
  setM('rate', (Pm && Pm.rate) ?? (T && T.rate));
  if (C) {
    next.cMeal = true; setM('mealPct', C.mealPct); mealPP = C.mealPP; mark('mealPP');
    next.cOtc = true; setM('otcMin', C.otcMin); setM('otcPP', C.otcPP);
    next.cWs = true; setM('wsPct', C.anyPP);
    next.cWt = true; setM('wtPct', C.wtPct);
  } else if (T) {
    next.cMeal = true; setM('mealPct', T.mealPct); mealPP = T.mealPP; mark('mealPP');
    if (opts.unpaid) { next.cWs = true; setM('wsPct', T.mealPP * 100); next.cWt = true; setM('wtPct', T.wtPct); }
  }
  return { inputs: next, measured, mealPP };
}
