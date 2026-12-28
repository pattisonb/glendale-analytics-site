import {
  Briefcase, Clock, FileSpreadsheet, FolderSearch, HeartPulse, IdCard, ReceiptText, ScanText, Timer, Users,
} from 'lucide-react';
import ContactBand from './ContactBand';
import IconList from './IconList';

const AREAS = [
  {
    icon: Clock,
    title: 'Wage and hour',
    body: 'Our core practice. We model damages and exposure under federal (FLSA) and state law: regular rate and overtime true-ups, missed meal and rest break premiums, rounding, off-the-clock work, minimum wage, expense reimbursement shortfalls, and wage statement, waiting time, and other derivative penalties.',
  },
  {
    icon: Users,
    title: 'PAGA and class actions',
    body: 'Penalty and damages estimation for Private Attorneys General Act claims, grounded in deep California experience. For class and hybrid actions we analyze data to identify trends, support claims, estimate potential liabilities, and support certification with statistical sampling and extrapolation.',
  },
  {
    icon: Briefcase,
    title: 'Labor and employment law',
    body: 'Expert support across employment-related matters: wage disputes, misclassification and exempt status review for groups of workers, joint employment analysis for staffing agencies and subcontractors, and economic models quantifying alleged lost wages in termination and discrimination matters.',
  },
  {
    icon: HeartPulse,
    title: 'Personal injury',
    body: 'Data-driven reports to assess damages, validate claims, and support case strategy. To see how we might quantify your clients’ claims, or to receive a sample report, please contact us.',
  },
  {
    icon: FolderSearch,
    title: 'Custom and unique legal matters',
    body: 'Some disputes don’t fit a standard mold. We provide tailored analytical support for unique, complex legal matters that require custom solutions, built from the actual records, whatever shape they arrive in.',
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
            <h2>Data in whatever form it exists</h2>
            <p>
              Clean or messy, structured or not. We convert, standardize, and
              integrate disparate sources into a single validated dataset, with
              a data inventory, field mapping, and validation summary
              documenting every step.
            </p>
            <p>The result is analysis you can defend.</p>
          </div>
          <IconList items={DATA_ITEMS} />
        </div>
      </section>
      <ContactBand
        title="Not sure where your matter fits?"
        text="Tell us about the claims and the data, and we’ll tell you how we can help."
      />
    </>
  );
}

export default PracticeAreas;
