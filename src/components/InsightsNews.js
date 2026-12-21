import { useState } from 'react';
import { NEWS_UPDATED, KEY_FIGURES, STORIES, WATCH, NEWS_NOTE } from '../data/news';
import './Insights.css';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// "2026-12-21" -> "December 21, 2026" (no Date object, so no timezone shift)
function formatUpdated(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

const CATEGORIES = ['All', ...Array.from(new Set(STORIES.map((s) => s.category)))];

function SourceLinks({ sources }) {
  return (
    <p className="ins-links">
      <span className="ins-links-label">Sources:</span>{' '}
      {sources.map((src, i) => (
        <span key={src.url}>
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

function StoryMeta({ story }) {
  return (
    <p className="ins-meta">
      <span className="ins-meta-cat">{story.category}</span>
      <span aria-hidden="true"> · </span>
      <span>{story.tag}</span>
      <span aria-hidden="true"> · </span>
      <span>{story.date}</span>
    </p>
  );
}

function StoryCard({ story, compact, headingLevel }) {
  const Heading = headingLevel;
  return (
    <article className={`ins-card ${compact ? 'ins-card-compact' : ''}`}>
      <StoryMeta story={story} />
      <Heading className="ins-card-title">{story.title}</Heading>
      <p className="ins-card-summary">{story.summary}</p>
      {!compact && story.why && (
        <p className="ins-why">
          <strong>Why it matters:</strong> {story.why}
        </p>
      )}
      {!compact && story.counsel && (
        <p className="ins-counsel">
          <strong>Counsel / source:</strong> {story.counsel}
        </p>
      )}
      <SourceLinks sources={story.sources} />
    </article>
  );
}

function NewsTeaser({ limit }) {
  const stories = STORIES.slice(0, limit);
  return (
    <section className="section ins-teaser">
      <div className="container">
        <h2 className="section-title">PAGA &amp; wage-and-hour news</h2>
        <p className="ins-updated">Updated {formatUpdated(NEWS_UPDATED)}</p>
        <div className="ins-teaser-grid">
          {stories.map((s) => (
            <StoryCard story={s} compact headingLevel="h3" key={s.id} />
          ))}
        </div>
      </div>
    </section>
  );
}

function InsightsNews({ limit }) {
  const [category, setCategory] = useState('All');

  if (limit) {
    return <NewsTeaser limit={limit} />;
  }

  const lead = STORIES.find((s) => s.lead);
  const rest = STORIES.filter((s) => s !== lead);
  const shown = category === 'All' ? rest : rest.filter((s) => s.category === category);
  const countFor = (c) => (c === 'All' ? rest.length : rest.filter((s) => s.category === c).length);

  return (
    <section className="section ins">
      <div className="container">
        <p className="ins-updated">Updated {formatUpdated(NEWS_UPDATED)}</p>

        <dl className="ins-figs" aria-label="Key figures">
          {KEY_FIGURES.map((f) => (
            <div className="ins-fig" key={f.label}>
              <dt className="ins-fig-label">{f.label}</dt>
              <dd className="ins-fig-value">{f.value}</dd>
            </div>
          ))}
        </dl>

        {lead && (
          <div className="ins-block">
            <h2 className="ins-eyebrow">Lead story</h2>
            <article className="ins-lead">
              <StoryMeta story={lead} />
              <h3 className="ins-lead-title">{lead.title}</h3>
              <p className="ins-card-summary">{lead.summary}</p>
              {lead.why && (
                <p className="ins-why">
                  <strong>Why it matters:</strong> {lead.why}
                </p>
              )}
              {lead.counsel && (
                <p className="ins-counsel">
                  <strong>Counsel / source:</strong> {lead.counsel}
                </p>
              )}
              <SourceLinks sources={lead.sources} />
            </article>
          </div>
        )}

        <div className="ins-block">
          <h2 className="section-title">{lead ? 'More stories' : 'Stories'}</h2>
          <div className="ins-filters" role="group" aria-label="Filter stories by category">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                className="ins-filter"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                key={c}
              >
                {c} ({countFor(c)})
              </button>
            ))}
          </div>
          <p className="ins-sr" role="status">
            Showing {shown.length} {shown.length === 1 ? 'story' : 'stories'}
            {category === 'All' ? '' : ` in ${category}`}
          </p>
          <div className="ins-list">
            {shown.map((s) => (
              <StoryCard story={s} headingLevel="h3" key={s.id} />
            ))}
          </div>
          <p className="ins-note">{NEWS_NOTE}</p>
        </div>

        <div className="ins-block">
          <h2 className="section-title">What to watch next</h2>
          <ol className="ins-watch">
            {WATCH.map((w) => (
              <li className="ins-watch-item" key={`${w.date}-${w.text}`}>
                <span className="ins-watch-date">{w.date}</span>
                <span className="ins-watch-text">{w.text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="ins-cta">
          <p className="ins-cta-text">
            Working on a matter these developments affect?
          </p>
          <div className="ins-cta-actions">
            <a href="#/estimator" className="btn btn-primary">
              Size a matter with the exposure estimator
            </a>
            <a href="#/contact" className="btn btn-outline-dark">Contact us</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default InsightsNews;
