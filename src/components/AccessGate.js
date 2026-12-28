import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import IconList from './IconList';
import { sendForm, mailtoHref, CONTACT_EMAIL } from '../lib/forms';

/* Sign-up gate for the estimator. A visitor fills in the request form, the
   details are sent to Glendale, and the estimator unlocks in this browser
   straight away. This is a lead-capture gate, not a security control: the
   estimator runs entirely in the browser. */

const STORAGE_KEY = 'ga-estimator-access';
const SUBJECT = 'Exposure estimator access request';

const REPRESENTS = [
  'Plaintiffs',
  'Employers (defense)',
  'In-house counsel',
  'Mediator or neutral',
  'Other',
];

const EMPTY = { name: '', firm: '', email: '', phone: '', represents: '', matter: '', consent: false };

function readAccess() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) || null;
  } catch (e) {
    return null;
  }
}

function saveAccess(record) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch (e) {
    /* Private browsing: access simply lasts for this visit. */
  }
}

function AccessGate({ children }) {
  const [access, setAccess] = useState(readAccess);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | sending | failed

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const fields = () => ({
    Name: form.name,
    Firm: form.firm,
    Email: form.email,
    Phone: form.phone,
    Represents: form.represents,
    Matter: form.matter,
    'May contact': form.consent ? 'Yes' : 'No',
  });

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await sendForm(SUBJECT, fields());
      const record = { name: form.name, email: form.email, at: new Date().toISOString() };
      saveAccess(record);
      setAccess(record);
      setStatus('idle');
    } catch (err) {
      setStatus('failed');
    }
  };

  if (access) {
    return (
      <>
        <div className="gate-unlocked" role="status">
          <div className="container gate-unlocked-inner">
            <span>
              The estimator is unlocked{access.name ? ` for ${access.name}` : ''}. A Glendale
              analyst can follow up with a full, defensible model.
            </span>
            <a href="#/contact">Request a full analysis</a>
          </div>
        </div>
        {children}
      </>
    );
  }

  return (
    <section className="section">
      <div className="container columns">
        <div>
          <h2>Request Access to the Estimator</h2>
          <p>
            Free for attorneys and in-house counsel. Tell us who you are and the
            estimator opens right away.
          </p>
          <IconList
            items={[
              'Low, base and high exposure for class and PAGA claims',
              'Measure rates from your own time and payroll files (they never leave your browser)',
              'A Glendale analyst can follow up with a full, defensible model',
            ]}
          />
          <p className="form-note">
            This is a screening estimate, not an expert opinion or legal advice.
          </p>
        </div>
        <form className="form" onSubmit={submit}>
          <label>
            Full name
            <input type="text" name="name" value={form.name} onChange={update} required autoComplete="name" />
          </label>
          <label>
            Firm or company
            <input type="text" name="firm" value={form.firm} onChange={update} required autoComplete="organization" />
          </label>
          <label>
            Work email
            <input type="email" name="email" value={form.email} onChange={update} required autoComplete="email" />
          </label>
          <label>
            Phone (optional)
            <input type="tel" name="phone" value={form.phone} onChange={update} autoComplete="tel" />
          </label>
          <label>
            You represent
            <select name="represents" value={form.represents} onChange={update} required>
              <option value="">Choose one</option>
              {REPRESENTS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </label>
          <label>
            Matter you&apos;re sizing (optional)
            <input type="text" name="matter" value={form.matter} onChange={update} />
          </label>
          <label className="gate-consent">
            <input type="checkbox" name="consent" checked={form.consent} onChange={update} required />
            <span>
              Glendale Analytics may contact me about this estimate. We don&apos;t
              share your details.
            </span>
          </label>
          <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Request Access'}
          </button>
          {status === 'failed' && (
            <p className="form-error" role="alert">
              <CircleAlert className="icon" aria-hidden="true" />
              <span>We couldn&apos;t send your request. Please try again, or email{' '}
              <a href={mailtoHref(SUBJECT, fields())}>{CONTACT_EMAIL}</a>.</span>
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

export default AccessGate;
