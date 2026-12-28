import { ArrowRight } from 'lucide-react';

/* Closing call to action, shared by every page that ends with one. */
function ContactBand({ title, text }) {
  return (
    <section className="band">
      <div className="container band-inner">
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <a href="#/contact" className="btn btn-light">
          Contact us <ArrowRight className="icon" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export default ContactBand;
