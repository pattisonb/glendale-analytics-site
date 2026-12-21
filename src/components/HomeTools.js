import InsightsNews from './InsightsNews';
import { ESTIMATOR_LIVE } from '../config';

function HomeTools() {
  return (
    <>
      {ESTIMATOR_LIVE && (
      <section className="section tools">
        <div className="container tools-grid">
          <div>
            <p className="tools-kicker">Exposure Estimator</p>
            <h2 className="section-title">Size the case. Before the data.</h2>
            <p>
              A free screening estimate for California wage-and-hour and PAGA
              matters. Enter the workforce and the claims, or load time and
              payroll records, and see a low, base and high range in seconds.
              Files stay in your browser.
            </p>
            <a href="#/estimator" className="btn btn-primary">Start an Estimate</a>
          </div>
          <ul className="chevron-list tools-list">
            <li>Meal and rest premiums, unpaid time, wage statements, waiting time and expenses</li>
            <li>PAGA penalties under the 2024 reform, with the reasonable-steps caps</li>
            <li>Rates measured from your own records when you have them</li>
            <li>A Glendale analyst can follow up with a full, defensible model</li>
          </ul>
        </div>
      </section>
      )}
      <InsightsNews limit={3} />
      <div className="container home-news-more">
        <a href="#/insights" className="btn btn-outline-dark">See All Insights</a>
      </div>
    </>
  );
}

export default HomeTools;
