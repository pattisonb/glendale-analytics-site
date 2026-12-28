import { ArrowRight, Scale, ShieldCheck, Users } from 'lucide-react';
import ContactBand from './ContactBand';

const SIDES = [
  { icon: Users, title: 'Plaintiff counsel', body: 'Damages and penalties measured from the records.' },
  { icon: ShieldCheck, title: 'Defense counsel', body: 'Exposure evaluated in gross and mitigated scenarios.' },
  { icon: Scale, title: 'Neutral engagements', body: 'Clear reports, neutral in tone, built to support resolution.' },
];

function Engagements() {
  return (
    <>
      <section className="section section-tint">
        <div className="container columns">
          <div>
            <h2>A results-driven firm</h2>
            <p>
              Our analysts have provided data analysis and damages modeling for
              leading labor and employment law firms, across wage and hour class
              actions, PAGA matters, personal injury, and other complex legal
              disputes.
            </p>
            <p>
              We understand the complexity, and the speed, our clients work at.
              We partner with counsel to deliver thorough, accurate, and usable
              analysis.
            </p>
            <a href="#/about" className="text-link">
              About the firm <ArrowRight className="icon" aria-hidden="true" />
            </a>
          </div>
          <div className="rows">
            {SIDES.map(({ icon: Icon, title, body }) => (
              <div className="row" key={title}>
                <Icon className="icon icon-lg" aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function HomeClose() {
  return (
    <ContactBand
      title="Mediation, certification, or trial ahead?"
      text="Tell us about the claims, the workforce, and the data you have."
    />
  );
}

export default Engagements;
