import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ESTIMATOR_LIVE } from '../config';
import logo from '../assets/logo.svg';
import wordmark from '../assets/wordmark-dark.svg';

const LINKS = [
  { route: 'home', href: '#/', label: 'Home' },
  { route: 'practice', href: '#/practice', label: 'Practice Areas' },
  { route: 'quick-estimate', href: '#/quick-estimate', label: 'Quick Estimate' },
  { route: 'estimator', href: '#/estimator', label: 'Exposure Estimator' },
  { route: 'insights', href: '#/insights', label: 'PAGA Insights' },
  { route: 'about', href: '#/about', label: 'About Us' },
  { route: 'contact', href: '#/contact', label: 'Contact', button: true },
];

function Nav({ route }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const Icon = open ? X : Menu;

  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="#/" className="nav-brand" onClick={() => setOpen(false)}>
          <img src={logo} alt="" className="nav-logo" />
          <img src={wordmark} alt="Glendale Analytics" className="nav-wordmark" />
        </a>
        <button
          type="button"
          ref={toggle}
          className="nav-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
        >
          <Icon className="icon" aria-hidden="true" />
        </button>
        <nav id="site-menu" aria-label="Main" className={`nav-links ${open ? 'is-open' : ''}`}>
          {LINKS.filter((l) => l.route !== 'estimator' || ESTIMATOR_LIVE).map((l) => (
            <a
              key={l.route}
              href={l.href}
              className={`${l.button ? 'btn btn-primary' : 'nav-link'} ${route === l.route ? 'is-active' : ''}`}
              aria-current={route === l.route ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Nav;
