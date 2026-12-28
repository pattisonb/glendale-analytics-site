import logo from '../assets/logo.svg';
import wordmark from '../assets/wordmark-white.svg';
import { ESTIMATOR_LIVE } from '../config';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand-row">
            <img src={logo} alt="" className="footer-logo" />
            <img src={wordmark} alt="Glendale Analytics" className="footer-wordmark" />
          </div>
          <p className="footer-copy">
            Expert data analysis for employment litigation: wage and hour,
            PAGA, class actions, and complex disputes.
          </p>
        </div>
        <div className="footer-col">
          <h2>Practice Areas</h2>
          <a href="#/practice">Wage and Hour</a>
          <a href="#/practice">PAGA and Class Actions</a>
          <a href="#/practice">Labor and Employment Law</a>
          <a href="#/practice">Personal Injury</a>
          <a href="#/practice">Custom Legal Matters</a>
        </div>
        <div className="footer-col">
          <h2>Site</h2>
          <a href="#/">Home</a>
          <a href="#/practice">Practice Areas</a>
          <a href="#/quick-estimate">Quick Estimate</a>
          {ESTIMATOR_LIVE && <a href="#/estimator">Exposure Estimator</a>}
          <a href="#/insights">PAGA News</a>
          <a href="#/insights/history">PAGA History</a>
          <a href="#/about">About Us</a>
          <a href="#/contact">Contact</a>
          <a
            href="https://www.linkedin.com/company/glendale-analytics"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
        </div>
        <div className="footer-col">
          <h2>Contact</h2>
          <a href="mailto:contact@glendaleanalytics.com">contact@glendaleanalytics.com</a>
          <span className="footer-muted">Serving clients nationwide</span>
        </div>
      </div>
      <div className="container footer-bottom">
        © {new Date().getFullYear()} Glendale Analytics, LLC. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
