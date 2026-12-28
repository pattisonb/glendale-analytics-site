import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { num, toYmd } from '../lib/estimatorCalc';
import { ESTIMATOR_DEFAULTS as D } from '../lib/estimatorDefaults';
import { QUICK_DEFAULTS, quickEstimate, roughUsd } from '../lib/quickEstimate';
import './QuickEstimate.css';

const SCOPES = [
  ['both', 'Class and PAGA'],
  ['class', 'Class only'],
  ['paga', 'PAGA only'],
];

function QuickEstimate() {
  const [today] = useState(() => new Date());
  const [form, setForm] = useState(() => ({ ...QUICK_DEFAULTS, filing: toYmd(today) }));
  const result = useMemo(() => quickEstimate(form, today), [form, today]);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const ready = result.base > 0;

  const number = (name, label, hint, props) => (
    <label>
      {label}
      <input type="number" inputMode="decimal" min="0" name={name} value={form[name]} onChange={update} aria-describedby={`qe-${name}`} {...props} />
      <span className="form-note" id={`qe-${name}`}>{hint}</span>
    </label>
  );

  return (
    <section className="section">
      <div className="container qe">
        <form className="form" onSubmit={(e) => e.preventDefault()}>
          <h2>Your matter</h2>
          {number('classSize', 'Class size', 'Everyone employed in the period, current and former.', { step: 1 })}
          <label>
            Filing date
            <input type="date" name="filing" value={form.filing} onChange={update} aria-describedby="qe-filing" />
            <span className="form-note" id="qe-filing">Actual or expected. Sets how far back the claims reach.</span>
          </label>
          {number('rate', 'Average hourly rate ($)', 'The regular rate of pay across the class.', { step: 0.01 })}
          <div className="qe-pair">
            {number('mealPct', 'Meal violations (%)', 'Share of shifts.', { max: 100, step: 1 })}
            {number('restPct', 'Rest violations (%)', 'Share of shifts.', { max: 100, step: 1 })}
          </div>
          <label>
            Claims
            <select name="scope" value={form.scope} onChange={update}>
              {SCOPES.map(([v, t]) => <option value={v} key={v}>{t}</option>)}
            </select>
          </label>
        </form>

        <div className="qe-result">
          <h2>Rough exposure range</h2>
          <div role="status">
            {ready ? (
              <>
                <p className="qe-range">
                  <span>{roughUsd(result.low)}</span> to <span>{roughUsd(result.high)}</span>
                </p>
                <p>Base case: <strong>{roughUsd(result.base)}</strong></p>
                {form.scope === 'paga' && (
                  <p>
                    PAGA counts each pay period once however many violations it has, so this
                    range is narrow whenever violations are common. Courts can award less.
                  </p>
                )}
              </>
            ) : (
              <p>Enter a class size to see a range.</p>
            )}
          </div>
          {ready && (
            <table className="qe-table">
              <caption>What makes up the base case</caption>
              <tbody>
                {result.parts.map((p) => (
                  <tr key={p.label}>
                    <th scope="row">{p.label}</th>
                    <td>{roughUsd(p.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="actions">
            <a href="#/contact" className="btn btn-primary">
              Get a full analysis <ArrowRight className="icon" aria-hidden="true" />
            </a>
          </div>

          <h3>What this assumes</h3>
          <p>
            About {num(result.headcount)} people employed at a time, from {D.turn}% annual
            turnover. {D.spw} shifts a week of {D.hps} hours, {D.otcMin} unpaid minutes a
            shift, inaccurate wage statements in {D.wsPct}% of pay periods, and {D.wtPct}% of
            former employees owed final wages. PAGA at ${D.pagaAmt} per pay period, with notice
            sent on the filing date. The low and high ends use half and one and a half times
            the violation rates.
          </p>
          <p className="form-note">
            California matters only. The starting figures are examples, not a
            prediction for any case. This is a rough screening range, not an
            expert opinion or legal advice. Nothing you enter leaves your browser.
          </p>
        </div>
      </div>
    </section>
  );
}

export default QuickEstimate;
