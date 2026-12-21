/* Form delivery for the contact form and the estimator access request.

   The site is static, so forms are delivered by Formspree (formspree.io).
   To switch it on: create a form there that emails
   contact@glendaleanalytics.com, then paste its ID (the part after /f/ in the
   form's URL) below. Until an ID is set, forms fall back to opening the
   visitor's email client with the message pre-filled. */

export const FORMSPREE_ID = '';

export const CONTACT_EMAIL = 'contact@glendaleanalytics.com';

export const formsConfigured = () => FORMSPREE_ID.trim() !== '';

/* Turn a field map into the lines of a plain-text email body. */
export function toLines(fields) {
  return Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
}

export function mailtoHref(subject, fields) {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    toLines(fields)
  )}`;
}

/* Send a form. Resolves to 'sent' when Formspree accepted it, or 'mailto'
   when no form ID is configured and the email client was opened instead.
   Rejects with an Error when delivery failed. */
export async function sendForm(subject, fields) {
  if (!formsConfigured()) {
    window.location.href = mailtoHref(subject, fields);
    return 'mailto';
  }
  const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID.trim()}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ _subject: subject, ...fields }),
  });
  if (!res.ok) {
    throw new Error(`Form delivery failed (${res.status})`);
  }
  return 'sent';
}
