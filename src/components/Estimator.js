import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SRC, calcAll, scale, summaryText, usd, num, pct, parseCsv, readTable,
  guessColumns, measure, measurementItems, measurementNotes, applyMeasured,
} from '../lib/estimatorCalc';
import { getDefaultInputs } from '../lib/estimatorDefaults';
import './Estimator.css';

const CONTACT_EMAIL = 'contact@glendaleanalytics.com';
const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const NO_FILE = 'No file loaded';

/* Spreadsheet reader: fetched only when someone picks an Excel file. The file
   itself is read in the browser and never sent anywhere. */
let xlsxPromise = null;
function loadXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (!xlsxPromise) {
    xlsxPromise = new Promise((resolve, reject) => {
      const fail = () => {
        xlsxPromise = null;
        reject(new Error('The spreadsheet reader did not load.'));
      };
      const s = document.createElement('script');
      s.src = XLSX_URL;
      s.async = true;
      s.onload = () => (window.XLSX ? resolve(window.XLSX) : fail());
      s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  return xlsxPromise;
}

async function readFile(file) {
  if (/\.(xlsx|xls)$/i.test(file.name)) {
    const XLSX = await loadXlsx();
    const wb = XLSX.read(await file.arrayBuffer(), { cellDates: false });
    const name = wb.SheetNames[0];
    const all = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: null });
    return { ...readTable(all), sheet: name };
  }
  return { ...readTable(parseCsv(await file.text())), sheet: file.name };
}

const SOURCES = [
  { k: 't', title: '1. Time records', hint: 'one row per shift', choose: 'Choose a time-records file' },
  { k: 'p', title: '2. Payroll records', hint: 'one row per employee per pay period', choose: 'Choose a payroll file' },
];

const CLASS_ROWS = [
  ['Meal premiums', 'cMeal', (x) => x.meal],
  ['Rest premiums', 'cRest', (x) => x.rest],
  ['Unpaid wages', 'cOtc', (x) => x.otc],
  ['Liquidated damages', 'cOtc', (x) => x.liq],
  ['Wage statement penalties', 'cWs', (x) => x.ws],
  ['Waiting time penalties', 'cWt', (x) => x.wt],
  ['Unreimbursed expenses', 'cExp', (x) => x.exp],
];

function Estimator({ onEstimate }) {
  const todayRef = useRef(null);
  if (!todayRef.current) todayRef.current = new Date();
  const today = todayRef.current;

  const [inputs, setInputs] = useState(() => getDefaultInputs(today));
  const [measured, setMeasured] = useState([]); // ids marked "measured", in the order applied
  const [mealPP, setMealPP] = useState(null);
  const [files, setFiles] = useState({ t: null, p: null }); // { name, head, rows }
  const [maps, setMaps] = useState({ t: {}, p: {} }); // column index per field
  const [opts, setOpts] = useState({ whole: true, waiv: false, unpaid: true, lag: '0' });
  const [data, setData] = useState(null); // last measurement { T, Pm, C, range }
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState({ text: '', error: false });
  const [copied, setCopied] = useState('');
  const touched = useRef(false);

  const results = useMemo(
    () => calcAll(inputs, { today, measured, mealPP }),
    [inputs, measured, mealPP, today]
  );
  const { low: lo, base: b, high: hi } = results;

  // Tell the parent about new totals, but only after the user changed something.
  const onEstimateRef = useRef(onEstimate);
  useEffect(() => { onEstimateRef.current = onEstimate; }, [onEstimate]);
  useEffect(() => {
    if (!touched.current) return undefined;
    const id = setTimeout(() => {
      if (onEstimateRef.current) onEstimateRef.current({ base: b.tot, low: lo.tot, high: hi.tot });
    }, 1000);
    return () => clearTimeout(id);
  }, [b.tot, lo.tot, hi.tot]);

  /* Inputs ------------------------------------------------------------------ */

  const setField = (id, value) => {
    touched.current = true;
    setInputs((prev) => ({ ...prev, [id]: value }));
    // Editing a measured value turns it back into an assumption.
    setMeasured((prev) => (prev.includes(id)
      ? prev.filter((x) => x !== id && !(id === 'mealPct' && x === 'mealPP'))
      : prev));
  };

  const isMeasured = (id) => measured.includes(id);

  const field = (id, label, props = {}, claim) => (
    <div className={`est-f${isMeasured(id) ? ' est-meas' : ''}${claim && !inputs[claim] ? ' est-off' : ''}`} key={id}>
      <label htmlFor={`est-${id}`}>{label}</label>
      <input
        id={`est-${id}`}
        type="number"
        inputMode="decimal"
        value={inputs[id]}
        onChange={(e) => setField(id, e.target.value)}
        {...props}
      />
    </div>
  );

  const dateField = (id, label) => (
    <div className="est-f" key={id}>
      <label htmlFor={`est-${id}`}>{label}</label>
      <input id={`est-${id}`} type="date" value={inputs[id]} onChange={(e) => setField(id, e.target.value)} />
    </div>
  );

  const selectField = (id, label, options, claim) => (
    <div className={`est-f${claim && !inputs[claim] ? ' est-off' : ''}`} key={id}>
      <label htmlFor={`est-${id}`}>{label}</label>
      <select id={`est-${id}`} value={inputs[id]} onChange={(e) => setField(id, e.target.value)}>
        {options.map(([v, t]) => <option value={v} key={v}>{t}</option>)}
      </select>
    </div>
  );

  const claimHead = (id, label) => (
    <h4 className="est-claim">
      <label className="est-chk">
        <input type="checkbox" checked={!!inputs[id]} onChange={(e) => setField(id, e.target.checked)} />
        <span>{label}</span>
      </label>
    </h4>
  );

  /* Start from data ----------------------------------------------------------- */

  const onFile = async (k, file) => {
    if (!file) return;
    setFiles((prev) => ({ ...prev, [k]: { name: file.name, head: null, rows: null } }));
    setMsg({ text: 'Reading…', error: false });
    try {
      const { head, rows, sheet } = await readFile(file);
      setFiles((prev) => ({ ...prev, [k]: { name: file.name, head, rows } }));
      setMaps((prev) => ({ ...prev, [k]: guessColumns(k, head) }));
      setData(null);
      setItems([]);
      setMsg({ text: `${rows.length.toLocaleString()} rows in "${sheet}". Check the column matches, then Measure.`, error: false });
    } catch (e) {
      setFiles((prev) => ({ ...prev, [k]: { name: file.name, head: null, rows: null } }));
      setMsg({ text: 'Could not read the file: ' + e.message, error: true });
    }
  };

  const loaded = (k) => (files[k] && files[k].rows ? files[k] : null);
  const anyLoaded = !!(loaded('t') || loaded('p'));

  const onMeasure = () => {
    const t = loaded('t'), p = loaded('p');
    if (!t && !p) { setMsg({ text: 'Load a file first.', error: true }); return; }
    try {
      const d = measure({
        time: t && { rows: t.rows, cols: maps.t },
        pay: p && { rows: p.rows, cols: maps.p, head: p.head },
        waiv: opts.waiv,
        lag: parseFloat(opts.lag) || 0,
      });
      setData(d);
      setItems(measurementItems(d));
      setMsg(measurementNotes(d));
    } catch (e) {
      setMsg({ text: e.message, error: true });
    }
  };

  const onApply = () => {
    if (!data) return;
    touched.current = true;
    const a = applyMeasured(inputs, data, { whole: opts.whole, unpaid: opts.unpaid });
    setInputs(a.inputs);
    setMeasured(a.measured);
    setMealPP(a.mealPP);
    setMsg({ text: 'Measured values are in the inputs below, marked "measured". Edit any of them to go back to an assumption.', error: false });
  };

  const onCopy = async () => {
    const s = summaryText(inputs, lo, b, hi, { measured, data: data || {} });
    try {
      await navigator.clipboard.writeText(s);
      setCopied('Summary copied.');
    } catch {
      setCopied('Copy was blocked by the browser.');
    }
  };

  /* Results ----------------------------------------------------------------- */

  const bar = scale(lo.tot, b.tot, hi.tot);
  const c = b.counts;
  const counts = [
    [num(c.cw), 'class workweeks'],
    [num(c.emps), 'class employees'],
    [num(c.formers), 'former employees (§ 203)'],
    [num(c.ppP), 'PAGA pay periods'],
  ];
  const row = (label, f, cls, fmt = usd) => (
    <tr className={cls} key={`${cls || ''}-${typeof label === 'string' ? label : label.key}`}>
      <td>{label}</td>
      <td>{fmt(f(lo))}</td>
      <td className="est-b">{fmt(f(b))}</td>
      <td>{fmt(f(hi))}</td>
    </tr>
  );
  const classRows = CLASS_ROWS.filter(([, k, f]) => inputs[k] && f(b) > 0);

  return (
    <section className="section est">
      <div className="container">
        {/* Start from data */}
        <div className="est-panel est-data">
          <h2 className="est-h">Start from data</h2>
          <p className="est-note">
            Optional. Load time records, payroll records, or both (CSV or Excel). Files are read in this
            browser and never uploaded. Measured values replace the assumed ones, are marked
            &quot;measured&quot;, and stay fixed in the low and high cases. With both files, shifts are matched
            to pay periods employee by employee, so premiums paid and hours paid are netted only within
            the same employee&apos;s pay period.
          </p>
          {SOURCES.map(({ k, title, hint, choose }) => (
            <div key={k}>
              <h3 className="est-sub">{title} <span className="est-note">{hint}</span></h3>
              <div className="est-top">
                <label className="est-drop" htmlFor={`est-file-${k}`}>
                  {choose}
                  <input
                    type="file"
                    id={`est-file-${k}`}
                    accept=".csv,.xlsx,.xls,.txt"
                    onChange={(e) => onFile(k, e.target.files[0])}
                  />
                </label>
                <span className="est-note">{files[k] ? files[k].name : NO_FILE}</span>
              </div>
              {loaded(k) && (
                <div className="est-maps">
                  {SRC[k].order.map((key) => {
                    const label = SRC[k].cols.find((col) => col[0] === key)[1];
                    const v = maps[k][key];
                    return (
                      <div key={key}>
                        <label htmlFor={`est-map-${k}-${key}`}>{label}{SRC[k].need[key] ? '' : ' (optional)'}</label>
                        <select
                          id={`est-map-${k}-${key}`}
                          value={v == null ? '' : String(v)}
                          onChange={(e) => setMaps((prev) => ({
                            ...prev,
                            [k]: { ...prev[k], [key]: e.target.value === '' ? null : +e.target.value },
                          }))}
                        >
                          <option value="">None</option>
                          {loaded(k).head.map((h, i) => <option value={i} key={i}>{h}</option>)}
                        </select>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          {anyLoaded && (
            <div>
              <div className="est-opts">
                <label>
                  <input type="checkbox" checked={opts.whole} onChange={(e) => setOpts({ ...opts, whole: e.target.checked })} />
                  Data covers the whole workforce (use it for headcount and turnover)
                </label>
                <label>
                  <input type="checkbox" checked={opts.waiv} onChange={(e) => setOpts({ ...opts, waiv: e.target.checked })} />
                  Treat shifts of 6 hours or less without a meal, and second meals on shifts of 12 hours or less, as waived
                </label>
                <label>
                  <input type="checkbox" checked={opts.unpaid} onChange={(e) => setOpts({ ...opts, unpaid: e.target.checked })} />
                  Without payroll: assume meal premiums were not paid (wage statements and waiting time follow)
                </label>
              </div>
              <div className="est-f est-lag">
                <label htmlFor="est-lag">Days from period end to the payroll date (0 if the date is the period end)</label>
                <input
                  type="number"
                  id="est-lag"
                  value={opts.lag}
                  min="0"
                  max="31"
                  step="1"
                  onChange={(e) => setOpts({ ...opts, lag: e.target.value })}
                />
              </div>
              <div className="est-btns">
                <button type="button" className="btn btn-outline-dark est-btn" onClick={onMeasure}>Measure</button>
                <button type="button" className="btn btn-primary est-btn" onClick={onApply} disabled={!data}>Use these values</button>
              </div>
              {items.length > 0 && (
                <div className="est-res">
                  {items.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}
                </div>
              )}
            </div>
          )}
          <div className={`est-msg${msg.error ? ' est-err' : ''}`} role="status">{msg.text}</div>
        </div>

        <div className="est-main">
          {/* Inputs */}
          <form className="est-panel" autoComplete="off" onSubmit={(e) => e.preventDefault()}>
            <h2 className="est-h">Inputs</h2>
            <p className="est-note">
              Defaults are starting points based on typical figures across matters Glendale Analytics has
              analyzed; they are not a prediction for any case. Every assumed rate is scaled 0.5× (low),
              1× (base) and 1.5× (high).
            </p>

            <h3 className="est-sub">Case dates</h3>
            {dateField('filing', 'Complaint filed')}
            {dateField('notice', 'PAGA notice to LWDA')}
            {dateField('end', 'Analysis through')}

            <h3 className="est-sub">Workforce</h3>
            {field('hc', 'Average non-exempt headcount', { min: 1, step: 1 })}
            {field('turn', 'Annual turnover (%)', { min: 0, step: 1 })}
            {field('rate', 'Average regular rate ($/hr)', { min: 0, step: 0.01 })}
            {field('spw', 'Shifts per week', { min: 0, max: 7, step: 0.1 })}
            {field('hps', 'Hours per shift', { min: 0, step: 0.25 })}

            {claimHead('cMeal', 'Meal periods (§§ 226.7, 512)')}
            {field('mealPct', 'Shifts with a violation (%)', { min: 0, max: 100, step: 0.5 }, 'cMeal')}

            {claimHead('cRest', 'Rest periods (§ 226.7)')}
            {field('restPct', 'Shifts with a violation (%)', { min: 0, max: 100, step: 0.5 }, 'cRest')}

            {claimHead('cOtc', 'Off-the-clock / unpaid time (§§ 1194, 1197)')}
            {field('otcMin', 'Unpaid minutes per shift', { min: 0, step: 0.5 }, 'cOtc')}
            {field('otcPP', 'PAGA pay periods affected (%)', { min: 0, max: 100, step: 1 }, 'cOtc')}
            {selectField('liq', 'Liquidated damages (§ 1194.2)', [['1', 'At minimum wage'], ['0', 'Exclude']], 'cOtc')}
            {field('minw', 'Average CA minimum wage ($/hr)', { min: 0, step: 0.01 }, 'cOtc')}

            {claimHead('cWs', 'Wage statements (§ 226)')}
            {field('wsPct', 'Pay periods with an inaccurate statement (%)', { min: 0, max: 100, step: 1 }, 'cWs')}

            {claimHead('cWt', 'Waiting time (§ 203)')}
            {field('wtPct', 'Former employees owed wages (%)', { min: 0, max: 100, step: 1 }, 'cWt')}

            {claimHead('cExp', 'Business expenses (§ 2802)')}
            {field('expAmt', 'Unreimbursed $ per workweek', { min: 0, step: 0.5 }, 'cExp')}
            {field('expPP', 'PAGA pay periods affected (%)', { min: 0, max: 100, step: 1 }, 'cExp')}

            <h3 className="est-sub">Interest and PAGA</h3>
            {selectField('intr', 'Prejudgment interest', [['1', 'Include'], ['0', 'Exclude']])}
            {field('pagaAmt', 'PAGA penalty per pay period ($)', { min: 0, step: 1 })}
            {selectField('cap', 'PAGA "reasonable steps" cap', [
              ['1', 'None'], ['0.3', '30% (steps after notice)'], ['0.15', '15% (steps before notice)'],
            ])}
          </form>

          {/* Results */}
          <div className="est-panel est-results">
            <h2 className="est-h">Exposure by claim</h2>

            <div className="est-headline" aria-live="polite">
              <div className="est-big">{usd(b.tot)}</div>
              <div className="est-range">
                Base case, class plus PAGA. Range {usd(lo.tot)} to {usd(hi.tot)}.
              </div>
              <div className="est-scale" aria-hidden="true">
                {Array.from({ length: 11 }, (_, i) => (
                  <div className={`est-tick${i % 5 ? '' : ' est-tick-m'}`} style={{ left: `${i * 10}%` }} key={i} />
                ))}
                <div className="est-band" style={{ left: `${bar.lo}%`, width: `${bar.hi - bar.lo}%` }} />
                <div className="est-ptr" style={{ left: `${bar.base}%` }} />
                <div className="est-lab est-lab-e" style={{ left: 0 }}>$0</div>
                <div className="est-lab" style={{ left: `${bar.base}%` }}>Base {usd(b.tot)}</div>
                <div className="est-lab est-lab-r" style={{ left: '100%' }}>{usd(bar.max)}</div>
              </div>
            </div>

            <div className="est-counts">
              {counts.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}
            </div>

            <div className="est-scroll">
              <table className="est-table">
                <thead>
                  <tr><th>Claim</th><th>Low</th><th>Base</th><th>High</th></tr>
                </thead>
                <tbody>
                  <tr className="est-sec"><td colSpan="4">Class</td></tr>
                  {classRows.map(([n, , f]) => row(n, f))}
                  {String(inputs.intr) === '1' && row('Prejudgment interest', (x) => x.int)}
                  {row('Class total', (x) => x.cls, 'est-tot')}
                  <tr className="est-sec"><td colSpan="4">PAGA</td></tr>
                  {b.paga.map((t, i) => row(
                    <span key={t.n}>{t.n} <span className="est-p">pay periods with a violation</span></span>,
                    (x) => x.paga[i].s,
                    'est-mem',
                    pct
                  ))}
                  {row('Pay periods with any violation', (x) => x.any, 'est-mem', pct)}
                  {row('PAGA total', (x) => x.net, 'est-tot')}
                  {row('Total exposure', (x) => x.tot, 'est-grand')}
                </tbody>
              </table>
            </div>

            <div className="est-btns">
              <a className="btn btn-primary est-btn" href="#/contact">Request a full analysis</a>
              <button type="button" className="btn btn-outline-dark est-btn" onClick={onCopy}>Copy summary</button>
            </div>
            <p className="form-note est-contact">
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              {copied && <> · <span role="status">{copied}</span></>}
            </p>

            <div className="est-fine">
              <p>
                <b>How this works.</b> Class claims count workweeks back four years from filing (Bus. &amp;
                Prof. Code § 17208). Wage statements count one year back (§ 226(e): $50 for the first pay
                period and $100 after, capped at $4,000 per employee, biweekly pay assumed). Waiting time
                counts former employees over three years at 30 days&apos; wages (§ 203). PAGA counts one year
                before the LWDA notice. Pay periods are workweeks ÷ 2, as under the 2024 reform, which
                halves penalties for weekly pay (§ 2699).
              </p>
              <p>
                <b>PAGA.</b> $100 per aggrieved employee per pay period (§ 2699(f)(2)), counted once for each
                pay period with any violation, without stacking penalties for multiple violation types. The
                share with any violation combines the type shares, assuming the types occur independently.
                Statute-specific penalties (for example §§ 210, 226.3, 558 and 1197.1) can be higher. The
                reform caps penalties at 15% or 30% for employers that took all reasonable steps to comply.
              </p>
              <p>
                <b>Interest.</b> Simple interest from the middle of the period: 10% on unpaid wages (Lab. Code
                § 218.6; Civ. Code § 3289), 7% on meal and rest premiums (<i>Naranjo v. Spectrum Security
                Services</i> (2022) 13 Cal.5th 93).
              </p>
              <p>
                <b>Preliminary.</b> This is a screening estimate built from assumed rates. It is not an expert
                opinion or legal advice. A full analysis replaces every assumption with rates measured from
                time and payroll records.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Estimator;
