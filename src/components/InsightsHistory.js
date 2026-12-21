import {
  SOURCES,
  HEADLINE_FIGURES,
  FILINGS,
  FILINGS_2025_COUNTS,
  FILINGS_SOURCES,
  MILESTONES,
  SETTLEMENT_STUDY,
  SETTLEMENT_CARDS,
  REFORM_CHANGES,
  INDUSTRY,
  TAKEAWAYS,
} from '../data/pagaHistory';
import './Insights.css';

const SOURCE_BY_ID = Object.fromEntries(SOURCES.map((s) => [s.id, s]));
const MAX_COUNT = Math.max(...FILINGS.map((f) => f.count));
const formatCount = (n) => n.toLocaleString('en-US');
const valueLabel = (f) => f.display || formatCount(f.count);

// Insert a gap marker wherever two listed years are not adjacent.
function withGaps(series) {
  const rows = [];
  series.forEach((f, i) => {
    if (i > 0) {
      const from = series[i - 1].year + 1;
      const to = f.year - 1;
      if (to >= from) {
        rows.push({ gap: true, key: `gap-${from}`, label: from === to ? `${from}` : `${from}–${to}` });
      }
    }
    rows.push({ ...f, key: `y-${f.year}` });
  });
  return rows;
}

function SourceRefs({ ids, prefix = 'Source' }) {
  const list = ids.map((id) => SOURCE_BY_ID[id]).filter(Boolean);
  if (list.length === 0) return null;
  return (
    <p className="ins-links">
      <span className="ins-links-label">{list.length > 1 ? `${prefix}s` : prefix}:</span>{' '}
      {list.map((src, i) => (
        <span key={src.id}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          <a href={src.url} target="_blank" rel="noreferrer">
            {src.label}
            <span className="ins-sr"> (opens in a new tab)</span>
          </a>
        </span>
      ))}
    </p>
  );
}

function FilingsChart() {
  const rows = withGaps(FILINGS);
  return (
    <figure className="ins-chart">
      <figcaption className="ins-chart-caption">
        PAGA notices filed with the LWDA, by calendar year
      </figcaption>
      <ul className="ins-legend" aria-hidden="true">
        <li><span className="ins-swatch" /> Before the 2024 reform</li>
        <li><span className="ins-swatch ins-swatch-reform" /> 2024 reform onward</li>
        <li><span className="ins-swatch ins-swatch-gap" /> No published count</li>
      </ul>

      {/* Visual chart; the same data follows as a table for screen readers. */}
      <div className="ins-bars" aria-hidden="true">
        {rows.map((r) =>
          r.gap ? (
            <div className="ins-gap" key={r.key}>
              <span className="ins-gap-mark" />
              <span className="ins-gap-text">{r.label}: no published count</span>
            </div>
          ) : (
            <div className={`ins-bar-row ${r.period === 'reform' ? 'ins-bar-row-reform' : ''}`} key={r.key}>
              <div className="ins-bar-year">{r.year}</div>
              <div className="ins-bar-body">
                <div className="ins-bar-track">
                  <div
                    className="ins-bar"
                    style={{ width: `calc((100% - 7.5rem) * ${(r.count / MAX_COUNT).toFixed(4)})` }}
                  />
                  <span className="ins-bar-value">{valueLabel(r)}</span>
                </div>
                {(r.period === 'reform' || r.note) && (
                  <div className="ins-bar-note">
                    {r.period === 'reform' && <span className="ins-bar-tag">Reform era</span>}
                    {r.note}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </div>

      <table className="ins-sr">
        <caption>PAGA notices filed with the LWDA, by calendar year</caption>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">Notices</th>
            <th scope="col">Period</th>
            <th scope="col">Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) =>
            r.gap ? (
              <tr key={r.key}>
                <th scope="row">{r.label}</th>
                <td colSpan={3}>No published count</td>
              </tr>
            ) : (
              <tr key={r.key}>
                <th scope="row">{r.year}</th>
                <td>{valueLabel(r)}</td>
                <td>{r.period === 'reform' ? '2024 reform onward' : 'Before the 2024 reform'}</td>
                <td>{r.note || ''}</td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </figure>
  );
}

function InsightsHistory() {
  return (
    <section className="section ins">
      <div className="container">
        <p className="ins-lede">
          California&apos;s Private Attorneys General Act lets an employee sue on
          the state&apos;s behalf for Labor Code penalties. This page sets out the
          published record: notices filed by year, the decisions and legislation
          that shaped the statute, settlement figures, and what changed with the
          2024 reform.
        </p>

        <dl className="ins-figs ins-figs-3" aria-label="Headline figures">
          {HEADLINE_FIGURES.map((f) => (
            <div className="ins-fig" key={f.label}>
              <dt className="ins-fig-label">{f.label}</dt>
              <dd className="ins-fig-value">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="ins-block">
          <h2 className="section-title">Notices filed by year</h2>
          <p className="ins-lede">
            PAGA notices filed with the LWDA by calendar year. The larger
            year-to-year changes coincide with court rulings on how PAGA claims
            interact with arbitration agreements.
          </p>
          <FilingsChart />
          <p className="ins-note">
            Counts are from DIR data as reported by Duane Morris. For 2025 two
            counts are published:{' '}
            {FILINGS_2025_COUNTS.map((c, i) => (
              <span key={c.source}>
                {i > 0 && ' and '}
                {c.value} per {c.by}
              </span>
            ))}
            ; the bar uses the Duane Morris figure. Years with no published count
            are left out rather than estimated.
          </p>
          <SourceRefs ids={FILINGS_SOURCES} />
        </div>

        <div className="ins-block">
          <h2 className="section-title">Milestones</h2>
          <p className="ins-lede">
            Legislation, regulation and court decisions from 2004 to November 2026.
          </p>
          <ol className="ins-timeline">
            {MILESTONES.map((m) => (
              <li className={`ins-event ${m.key ? 'ins-event-key' : ''}`} key={m.date + m.title}>
                <div className="ins-event-date">{m.date}</div>
                <h3 className="ins-event-title">{m.title}</h3>
                <p className="ins-event-body">{m.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="ins-block">
          <h2 className="section-title">Settlement figures</h2>
          <p className="ins-lede">
            Published figures on settlement size, payments to employees, awards
            and time to resolution, each with its source.
          </p>

          <div className="ins-panel">
            <h3 className="ins-panel-title">Average settlement and average paid to each employee</h3>
            <p className="ins-attribution">{SETTLEMENT_STUDY.attribution}</p>
            <div className="ins-scroll">
              <table className="ins-table">
                <thead>
                  <tr>
                    <th scope="col">Resolved by</th>
                    <th scope="col">Average settlement</th>
                    <th scope="col">Average paid to each employee</th>
                  </tr>
                </thead>
                <tbody>
                  {SETTLEMENT_STUDY.rows.map((r) => (
                    <tr key={r.label}>
                      <th scope="row">{r.label}</th>
                      <td>{r.averageSettlement}</td>
                      <td>{r.averagePerEmployee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <SourceRefs ids={SETTLEMENT_STUDY.sources} />
          </div>

          <div className="ins-cards">
            {SETTLEMENT_CARDS.map((c) => (
              <div className="ins-card" key={c.title}>
                <p className="ins-card-figure">{c.value}</p>
                <h3 className="ins-card-title">{c.title}</h3>
                <p className="ins-card-summary">{c.body}</p>
                <SourceRefs ids={c.sources} />
              </div>
            ))}
          </div>
        </div>

        <div className="ins-block">
          <h2 className="section-title">After the 2024 reform</h2>
          <p className="ins-lede">
            The reform changed how penalties are calculated. Published notice
            counts have not fallen since, and the mix of industries named in
            notices has shifted.
          </p>
          <div className="ins-two">
            <div>
              <h3 className="ins-sub">What the reform changed</h3>
              <dl className="ins-reform">
                {REFORM_CHANGES.map((r) => (
                  <div className="ins-reform-item" key={r.title}>
                    <dt>{r.title}</dt>
                    <dd>{r.body}</dd>
                  </div>
                ))}
              </dl>
              <SourceRefs ids={['polsinelli']} prefix="Source for the split" />
            </div>
            <div>
              <h3 className="ins-sub">Notices by industry, since the reform</h3>
              <div className="ins-scroll">
                <table className="ins-table">
                  <caption className="ins-table-caption">
                    Change in notices, {INDUSTRY.period}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Industry</th>
                      <th scope="col">vs. pre-reform</th>
                      <th scope="col">Year over year</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INDUSTRY.rows.map((r) => (
                      <tr key={r.industry}>
                        <th scope="row">{r.industry}</th>
                        <td>{r.vsPreReform}</td>
                        <td>{r.yearOverYear}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="ins-note">{INDUSTRY.filers}</p>
              <SourceRefs ids={INDUSTRY.sources} />
            </div>
          </div>
        </div>

        <div className="ins-block ins-takeaways">
          <h2 className="section-title">What this means for exposure</h2>
          <div className="ins-takeaway-grid">
            {TAKEAWAYS.map((t) => (
              <div className="ins-takeaway" key={t.title}>
                <h3 className="ins-sub">{t.title}</h3>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
          <div className="ins-cta-actions">
            <a href="#/estimator" className="btn btn-primary">
              Size a matter with the exposure estimator
            </a>
            <a href="#/contact" className="btn btn-outline-dark">Contact us</a>
          </div>
        </div>

        <div className="ins-block ins-sources">
          <h2 className="ins-eyebrow">Sources</h2>
          <ul className="chevron-list">
            {SOURCES.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.label}
                  <span className="ins-sr"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="ins-note">
            Figures are reproduced from the public sources listed and have not
            been independently audited. Milestone descriptions are summaries, not
            legal advice.
          </p>
        </div>
      </div>
    </section>
  );
}

export default InsightsHistory;
