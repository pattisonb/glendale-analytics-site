import { FileSpreadsheet, Gavel, Handshake } from 'lucide-react';

const SERVICES = [
  {
    icon: FileSpreadsheet,
    title: 'Expert data analysis',
    body: 'We convert, extract, and consolidate large, irregular payroll, HR, and timekeeping datasets, and deliver reliable analysis for complex legal matters.',
  },
  {
    icon: Handshake,
    title: 'Settlement and mediation',
    body: 'Engaged on the eve of mediation? We move fast. Balanced exposure models, with gross and mitigated scenarios, support productive resolution on your timeline.',
  },
  {
    icon: Gavel,
    title: 'Class certification, PAGA, and trial',
    body: 'Defensible expert reports, declarations, and rebuttals, with testimony support designed to withstand scrutiny in deposition or at trial.',
  },
];

function Services() {
  return (
    <section className="section">
      <div className="container split">
        <div className="split-head">
          <h2>What we deliver</h2>
          <p className="lede">
            From raw records to the witness stand: analytical support at every
            stage of a dispute.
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
