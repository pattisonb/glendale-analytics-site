import { useEffect, useState } from 'react';
import './App.css';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Services from './components/Services';
import Engagements, { HomeClose } from './components/Engagements';
import PracticeAreas from './components/PracticeAreas';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AccessGate from './components/AccessGate';
import Estimator from './components/Estimator';
import QuickEstimate from './components/QuickEstimate';
import InsightsNews from './components/InsightsNews';
import InsightsHistory from './components/InsightsHistory';
import HomeTools from './components/HomeTools';
import { ESTIMATOR_LIVE } from './config';
import InsightsTabs from './components/InsightsTabs';

/* Tiny hash router — no dependencies.
   Routes: #/ #/practice #/quick-estimate #/estimator #/insights #/insights/history #/about #/contact */

function getRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return hash.replace(/\/$/, '') || 'home';
}

function App() {
  const [route, setRoute] = useState(getRoute());

  useEffect(() => {
    const onHash = () => {
      setRoute(getRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // The full estimator is off the public site until approval is built; its
  // address shows the open quick estimate instead.
  const shownRoute = route === 'estimator' && !ESTIMATOR_LIVE ? 'quick-estimate' : route;

  let page;
  switch (shownRoute) {
    case 'practice':
      page = (
        <>
          <Hero
            variant="page"
            title="Practice areas"
            subtitle="Expert analysis across the employment litigation lifecycle"
          />
          <PracticeAreas />
        </>
      );
      break;
    case 'quick-estimate':
      page = (
        <>
          <Hero
            variant="page"
            title="Quick exposure estimate"
            subtitle="A rough range for a California wage-and-hour or PAGA matter, from the few facts that move it most"
          />
          <QuickEstimate />
        </>
      );
      break;
    case 'estimator':
      page = ESTIMATOR_LIVE ? (
        <>
          <Hero
            variant="page"
            title="Exposure estimator"
            subtitle="Size the case before the data: a free screening estimate for California wage-and-hour and PAGA matters"
          />
          <AccessGate>
            <Estimator />
          </AccessGate>
        </>
      ) : null;
      break;
    case 'insights':
      page = (
        <>
          <Hero
            variant="page"
            title="PAGA Insights"
            subtitle="The rulings, regulations and rate changes that move exposure numbers in California"
          />
          <InsightsTabs active="news" />
          <InsightsNews />
        </>
      );
      break;
    case 'insights/history':
      page = (
        <>
          <Hero
            variant="page"
            title="PAGA Insights"
            subtitle="Twenty-two years of PAGA: the filings, the rulings and the reform"
          />
          <InsightsTabs active="history" />
          <InsightsHistory />
        </>
      );
      break;
    case 'about':
      page = (
        <>
          <Hero
            variant="page"
            title="Who we are"
            subtitle="A boutique firm of technical analysts supporting plaintiff, defense, and neutral engagements"
          />
          <About />
        </>
      );
      break;
    case 'contact':
      page = (
        <>
          <Hero variant="page" title="Contact" subtitle="We respond quickly, often the same day" />
          <Contact />
        </>
      );
      break;
    default:
      page = (
        <>
          <Hero variant="home" />
          <Services />
          <Engagements />
          <HomeTools />
          <HomeClose />
        </>
      );
  }

  return (
    <div className="App">
      <button
        type="button"
        className="skip-link"
        onClick={() => document.getElementById('main').focus()}
      >
        Skip to content
      </button>
      <Nav route={shownRoute.split('/')[0]} />
      <main id="main" tabIndex="-1">{page}</main>
      <Footer />
    </div>
  );
}

export default App;
