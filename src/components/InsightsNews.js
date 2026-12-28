import { useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import ContactBand from './ContactBand';
import { titleCase } from '../lib/titleCase';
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

// Entries saying counsel could not be identified are notes for us, not readers.
const namesCounsel = (story) => story.counsel && !/^counsel not /i.test(story.counsel);

function SourceLinks({ sources }) {
  return (
    <p className="ins-links">
      <span className="ins-links-label">Sources:</span>{' '}
      {sources.map((src) => (
        <span key={src.url}>
          <a href={src.url} target="_blank" rel="noreferrer">
            {src.label}
            <ExternalLink className="icon icon-sm" aria-hidden="true" />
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
      <span className="ins-meta-cat">{titleCase(story.category)}</span>
      <span>{titleCase(story.tag)}</span>
      <span>{story.date}</span>
    </p>
  );
}

function StoryCard({ story, compact, headingLevel }) {
  const Heading = headingLevel;
  return (
    <article className={`ins-card ${compact ? 'ins-card-compact' : ''}`}>
      <StoryMeta story={story} />
      <Heading className="ins-card-title">{titleCase(story.title)}</Heading>
      <p className="ins-card-summary">{story.summary}</p>
      {!compact && story.why && (
        <p className="ins-why">
          <strong>Why it matters:</strong> {story.why}
        </p>
      )}
      {!compact && namesCounsel(story) && (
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
    <section className="section ins">
      <div className="container">
        <h2>PAGA and Wage and Hour News</h2>
        <p className="ins-updated">Updated {formatUpdated(NEWS_UPDATED)}</p>
        <div className="ins-teaser-grid">
          {stories.map((s) => (
            <StoryCard story={s} compact headingLevel="h3" key={s.id} />
          ))}
        </div>
        <a href="#/insights" className="text-link">
          See All Insights <ArrowRight className="icon" aria-hidden="true" />
        </a>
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
    <>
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
            <h2>Lead Story</h2>
            <article className="ins-lead">
              <StoryMeta story={lead} />
              <h3 className="ins-lead-title">{titleCase(lead.title)}</h3>
              <p className="ins-card-summary">{lead.summary}</p>
              {lead.why && (
                <p className="ins-why">
                  <strong>Why it matters:</strong> {lead.why}
                </p>
              )}
              {namesCounsel(lead) && (
                <p className="ins-counsel">
                  <strong>Counsel / source:</strong> {lead.counsel}
                </p>
              )}
              <SourceLinks sources={lead.sources} />
            </article>
          </div>
        )}

        <div className="ins-block">
          <h2>{lead ? 'More Stories' : 'Stories'}</h2>
          <div className="ins-filters" role="group" aria-label="Filter stories by category">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                className="ins-filter"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                key={c}
              >
                {titleCase(c)} ({countFor(c)})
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
          <h2>Upcoming Dates</h2>
          <ol className="ins-watch">
            {WATCH.map((w) => (
              <li className="ins-watch-item" key={`${w.date}-${w.text}`}>
                <span className="ins-watch-date">{w.date}</span>
                <span className="ins-watch-text">{w.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
    <ContactBand
      title="Contact Us About a Matter"
      text="We can estimate how a new ruling or rate change affects exposure."
    />
    </>
  );
}

export default InsightsNews;
