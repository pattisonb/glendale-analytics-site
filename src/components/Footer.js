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
          <h2>Practice areas</h2>
          <a href="#/practice">Wage and hour</a>
          <a href="#/practice">PAGA and class actions</a>
          <a href="#/practice">Labor and employment law</a>
          <a href="#/practice">Personal injury</a>
          <a href="#/practice">Custom legal matters</a>
        </div>
        <div className="footer-col">
          <h2>Site</h2>
          <a href="#/">Home</a>
          <a href="#/practice">Practice areas</a>
          <a href="#/quick-estimate">Quick estimate</a>
          {ESTIMATOR_LIVE && <a href="#/estimator">Exposure estimator</a>}
          <a href="#/insights">PAGA news</a>
          <a href="#/insights/history">PAGA history</a>
          <a href="#/about">About us</a>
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
