import { useState } from 'react';
import { ArrowRight, CircleAlert, CircleCheck, ExternalLink, Mail } from 'lucide-react';
import { sendForm, formsConfigured, mailtoHref, CONTACT_EMAIL } from '../lib/forms';

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const subject = () => `Website inquiry from ${form.name}`;
  const fields = () => ({ Name: form.name, Email: form.email, Message: form.message });

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const result = await sendForm(subject(), fields());
      setStatus(result === 'sent' ? 'sent' : 'idle');
    } catch (err) {
      setStatus('failed');
    }
  };

  return (
    <section className="section">
      <div className="container columns">
        <div>
          <h2>Send Us a Message</h2>
          <p>
            Please include the claims at issue, the approximate number of
            employees, and the records available. We&apos;ll reply to discuss
            next steps.
          </p>
          <ul className="contact-links">
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`}>
                <Mail className="icon" aria-hidden="true" /> {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/company/glendale-analytics"
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink className="icon" aria-hidden="true" /> Glendale Analytics on LinkedIn
              </a>
            </li>
          </ul>
        </div>
        {status === 'sent' ? (
          <div className="form" role="status">
            <h3><CircleCheck className="icon" aria-hidden="true" /> Message Sent</h3>
            <p className="form-sent">
              Thank you, {form.name}. We&apos;ll reply to {form.email}, often the
              same day.
            </p>
          </div>
        ) : (
          <form className="form" onSubmit={submit}>
            <label>
              Name
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={update}
                required
                autoComplete="name"
              />
            </label>
            <label>
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={update}
                required
                autoComplete="email"
              />
            </label>
            <label>
              Message
              <textarea
                name="message"
                rows="6"
                value={form.message}
                onChange={update}
                required
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send Message'}
              <ArrowRight className="icon" aria-hidden="true" />
            </button>
            {status === 'failed' && (
              <p className="form-error" role="alert">
                <CircleAlert className="icon" aria-hidden="true" />
                <span>We couldn&apos;t send your message. Please try again, or email{' '}
                <a href={mailtoHref(subject(), fields())}>{CONTACT_EMAIL}</a>.</span>
              </p>
            )}
            {!formsConfigured() && (
              <p className="form-note">
                Submitting opens your email client with the message pre-filled.
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}

export default Contact;
