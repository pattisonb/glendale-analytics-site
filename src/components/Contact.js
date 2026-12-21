import { useState } from 'react';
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
      <div className="container contact-grid">
        <div>
          <h2 className="section-title">Contact us</h2>
          <p>
            Tell us a little about your matter — the claims at issue, the size
            of the workforce, and the shape of the data — and we&apos;ll follow up
            to discuss how we can help.
          </p>
          <div className="contact-details">
            <p>
              <strong>Email</strong><br />
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
            <p>
              <strong>LinkedIn</strong><br />
              <a
                href="https://www.linkedin.com/company/glendale-analytics"
                target="_blank"
                rel="noreferrer"
              >
                Glendale Analytics
              </a>
            </p>
          </div>
        </div>
        {status === 'sent' ? (
          <div className="contact-form" role="status">
            <h3>Message sent</h3>
            <p className="form-sent">
              Thank you, {form.name}. We&apos;ll reply to {form.email}, often the
              same day.
            </p>
          </div>
        ) : (
          <form className="contact-form" onSubmit={submit}>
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
            </button>
            {status === 'failed' && (
              <p className="form-error" role="alert">
                We couldn&apos;t send your message. Please try again, or email{' '}
                <a href={mailtoHref(subject(), fields())}>{CONTACT_EMAIL}</a>.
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
