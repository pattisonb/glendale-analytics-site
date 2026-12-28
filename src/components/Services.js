import { FileSpreadsheet, Gavel, Handshake } from 'lucide-react';

const SERVICES = [
  {
    icon: FileSpreadsheet,
    title: 'Data Analysis',
    body: 'We extract payroll, HR, and timekeeping data from whatever format it was produced in, combine it into a single dataset, and test it for violations and unpaid wages.',
  },
  {
    icon: Handshake,
    title: 'Mediation and Settlement',
    body: 'We prepare exposure models for mediation, showing both gross and mitigated scenarios, and we can work to short deadlines when a mediation date is close.',
  },
  {
    icon: Gavel,
    title: 'Expert Reports and Testimony',
    body: 'We prepare expert reports, declarations, and rebuttals for class certification, PAGA, and trial, and we support counsel with testimony at deposition and in court.',
  },
];

function Services() {
  return (
    <section className="section">
      <div className="container split">
        <div className="split-head">
          <h2>Our Services</h2>
          <p className="lede">
            We support counsel from the first production of records through
            mediation, class certification, and trial.
          </p>
        </div>
        <div className="rows">
          {SERVICES.map(({ icon: Icon, title, body }) => (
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
  );
}

export default Services;
