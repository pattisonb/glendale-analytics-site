import {
  Briefcase, Clock, FileSpreadsheet, FolderSearch, HeartPulse, IdCard, ReceiptText, ScanText, Timer, Users,
} from 'lucide-react';
import ContactBand from './ContactBand';
import IconList from './IconList';

const AREAS = [
  {
    icon: Clock,
    title: 'Wage and Hour',
    body: 'Our core practice. We model damages and exposure under federal (FLSA) and state law: regular rate and overtime true-ups, missed meal and rest break premiums, rounding, off-the-clock work, minimum wage, expense reimbursement shortfalls, and wage statement, waiting time, and other derivative penalties.',
  },
  {
    icon: Users,
    title: 'PAGA and Class Actions',
    body: 'Penalty and damages estimation for Private Attorneys General Act claims. For class and hybrid actions we analyze data to identify trends, support claims, estimate potential liabilities, and support certification with statistical sampling and extrapolation.',
  },
  {
    icon: Briefcase,
    title: 'Labor and Employment Law',
    body: 'Expert support across employment-related matters: wage disputes, misclassification and exempt status review for groups of workers, joint employment analysis for staffing agencies and subcontractors, and economic models quantifying alleged lost wages in termination and discrimination matters.',
  },
  {
    icon: HeartPulse,
    title: 'Personal Injury',
    body: 'We prepare reports that calculate economic damages and test whether the records support the claims. A sample report is available on request.',
  },
  {
    icon: FolderSearch,
    title: 'Custom Legal Matters',
    body: 'We also take on matters outside these categories when they turn on large or complicated records. Contact us to discuss whether the data can answer your question.',
  },
];

const DATA_ITEMS = [
  { icon: FileSpreadsheet, text: 'Excel / CSV exports and irregular spreadsheet data' },
  { icon: ReceiptText, text: 'Payroll registers from ADP, Paychex, Paycom, and similar systems' },
  { icon: Timer, text: 'Timekeeping exports (Kronos/UKG, TSheets, POS systems)' },
  { icon: ScanText, text: 'PDF pay stubs and timesheets, including scanned documents' },
  { icon: IdCard, text: 'HR rosters, schedules, and personnel data' },
];

function PracticeAreas() {
  return (
    <>
      <section className="section">
        <div className="container rows rows-wide">
          {AREAS.map(({ icon: Icon, title, body }) => (
            <article className="row" key={title}>
              <Icon className="icon icon-lg" aria-hidden="true" />
              <h2>{title}</h2>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section section-tint">
        <div className="container columns">
          <div>
            <h2>Data We Work With</h2>
            <p>
              We convert records from different systems and formats into a single
              dataset. Each project includes a data inventory, a field map,
              and a validation summary that document every step.
            </p>
          </div>
          <IconList items={DATA_ITEMS} />
        </div>
      </section>
      <ContactBand
        title="Contact Us About a Matter"
        text="Send us a short description of the claims and the records available."
      />
    </>
  );
}

export default PracticeAreas;
