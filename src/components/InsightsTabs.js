const TABS = [
  { key: 'news', href: '#/insights', label: 'News' },
  { key: 'history', href: '#/insights/history', label: 'History & Data' },
];

function InsightsTabs({ active }) {
  return (
    <nav className="tabs" aria-label="PAGA Insights sections">
      <div className="container tabs-inner">
        {TABS.map((t) => (
          <a
            key={t.key}
            href={t.href}
            className={active === t.key ? 'is-active' : ''}
            aria-current={active === t.key ? 'page' : undefined}
          >
            {t.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export default InsightsTabs;
