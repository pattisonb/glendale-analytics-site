import { ArrowRight, Scale, ShieldCheck, Users } from 'lucide-react';
import ContactBand from './ContactBand';

const SIDES = [
  { icon: Users, title: 'Plaintiff Counsel', body: 'We measure violation rates and calculate damages and penalties from the employer’s records.' },
  { icon: ShieldCheck, title: 'Defense Counsel', body: 'We estimate exposure for each claim, in gross and mitigated scenarios.' },
  { icon: Scale, title: 'Neutral Engagements', body: 'We prepare neutral reports that help the parties reach a resolution.' },
];

function Engagements() {
  return (
    <>
      <section className="section section-tint">
        <div className="container columns">
          <div>
            <h2>Who We Work With</h2>
            <p>
              Our analysts have provided data analysis and damages modeling for
              leading labor and employment law firms, across wage and hour class
              actions, PAGA matters, personal injury, and other complex legal
              disputes.
            </p>
            <p>
              We take engagements from either side, and as a neutral, in
              California and nationwide.
            </p>
            <a href="#/about" className="text-link">
              About Our Firm <ArrowRight className="icon" aria-hidden="true" />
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
      title="Contact Us About a Matter"
      text="Send us a short description of the claims and the records available."
    />
  );
}

export default Engagements;
