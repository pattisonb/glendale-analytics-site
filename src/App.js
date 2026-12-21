import { useEffect, useState } from 'react';
import './App.css';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Services from './components/Services';
import Stats from './components/Stats';
import Engagements from './components/Engagements';
import PracticeAreas from './components/PracticeAreas';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AccessGate from './components/AccessGate';
import Estimator from './components/Estimator';
import InsightsNews from './components/InsightsNews';
import InsightsHistory from './components/InsightsHistory';
import HomeTools from './components/HomeTools';
import { ESTIMATOR_LIVE } from './config';
import InsightsTabs from './components/InsightsTabs';

/* Tiny hash router — no dependencies.
   Routes: #/ #/practice #/estimator #/insights #/insights/history #/about #/contact */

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

  // The estimator is off the public site until approval is built.
  const shownRoute = route === 'estimator' && !ESTIMATOR_LIVE ? 'home' : route;

  let page;
  switch (shownRoute) {
    case 'practice':
      page = (
        <>
          <Hero
            variant="page"
            title="Practice Areas"
            subtitle="Expert analysis across the employment litigation lifecycle"
          />
          <PracticeAreas />
        </>
      );
      break;
    case 'estimator':
      page = ESTIMATOR_LIVE ? (
        <>
          <Hero
            variant="page"
            title="Exposure Estimator"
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
            title="Who We Are"
            subtitle="Data-powered insight. Expert analytics that drive resolution."
          />
          <About />
        </>
      );
      break;
    case 'contact':
      page = (
        <>
          <Hero variant="page" title="Contact" subtitle="We respond quickly — often the same day" />
          <Contact />
        </>
      );
      break;
    default:
      page = (
        <>
          <Hero variant="home" />
          <Services />
          <Stats />
          <HomeTools />
          <Engagements />
        </>
      );
  }

  return (
    <div className="App">
      <Nav route={shownRoute.split('/')[0]} />
      <main>{page}</main>
      <Footer />
    </div>
  );
}

export default App;
