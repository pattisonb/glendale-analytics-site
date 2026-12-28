import { ArrowRight } from 'lucide-react';
import IconList from './IconList';
import InsightsNews from './InsightsNews';
import { ESTIMATOR_LIVE } from '../config';

function HomeTools() {
  return (
    <>
      {ESTIMATOR_LIVE && (
        <section className="section section-tint">
          <div className="container columns">
            <div>
              <h2>Size the case before the data</h2>
              <p>
                A free screening estimate for California wage-and-hour and PAGA
                matters. Enter the workforce and the claims, or load time and
                payroll records, and see a low, base and high range in seconds.
                Files stay in your browser.
              </p>
              <div className="actions">
                <a href="#/estimator" className="btn btn-primary">
                  Start an estimate <ArrowRight className="icon" aria-hidden="true" />
                </a>
              </div>
            </div>
            <IconList
              items={[
                'Meal and rest premiums, unpaid time, wage statements, waiting time and expenses',
                'PAGA penalties under the 2024 reform, with the reasonable-steps caps',
                'Rates measured from your own records when you have them',
                'A Glendale analyst can follow up with a full, defensible model',
              ]}
            />
          </div>
        </section>
      )}
      <InsightsNews limit={3} />
    </>
  );
}

export default HomeTools;
