import { ArrowRight, Database, FileText, Gavel, Handshake, ReceiptText, TableProperties, Clock } from 'lucide-react';

const RECORDS = [
  { icon: Clock, text: 'Time punches and schedules' },
  { icon: ReceiptText, text: 'Payroll registers and pay stubs' },
  { icon: Database, text: 'HR rosters and personnel data' },
];

const WORK = [
  { icon: TableProperties, text: 'A validated, documented dataset' },
  { icon: Handshake, text: 'Exposure models for mediation' },
  { icon: FileText, text: 'Expert reports and declarations' },
  { icon: Gavel, text: 'Deposition and trial testimony' },
];

function SheetList({ title, items }) {
  return (
    <div className="sheet-part">
      <h2>{title}</h2>
      <ul>
        {items.map(({ icon: Icon, text }) => (
          <li key={text}>
            <Icon className="icon" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Hero({ variant = 'home', title, subtitle }) {
  if (variant === 'page') {
    return (
      <section className="hero hero-page">
        <div className="container">
          <h1>{title}</h1>
          {subtitle && <p className="hero-sub">{subtitle}</p>}
        </div>
      </section>
    );
  }

  return (
    <section className="hero">
      <div className="container hero-split">
        <div>
          <h1>
            Complex data.<br />
            Clear answers.
          </h1>
          <p className="hero-sub">
            Glendale Analytics converts large, irregular payroll and timekeeping
            data into clear, defensible damages models and expert testimony for
            wage and hour, PAGA, and class action matters nationwide.
          </p>
          <div className="actions">
            <a href="#/contact" className="btn btn-primary">
              Discuss a matter <ArrowRight className="icon" aria-hidden="true" />
            </a>
            <a href="#/quick-estimate" className="btn btn-secondary">Get a quick estimate</a>
          </div>
        </div>
        <div className="sheet">
          <SheetList title="Records you send" items={RECORDS} />
          <SheetList title="Work you receive" items={WORK} />
        </div>
      </div>
    </section>
  );
}

export default Hero;
