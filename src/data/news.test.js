import { NEWS_UPDATED, KEY_FIGURES, STORIES, WATCH } from './news';

/* Guards the news data file, which is edited weekly (by hand or by the
   scheduled sweep described in docs/news-sweep.md). */

const isHttpUrl = (u) => typeof u === 'string' && /^https?:\/\/\S+\.\S+/.test(u);
const filled = (v) => typeof v === 'string' && v.trim().length > 0;

test('NEWS_UPDATED is a real YYYY-MM-DD date that is not in the future', () => {
  expect(NEWS_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  const d = new Date(`${NEWS_UPDATED}T00:00:00Z`);
  expect(Number.isNaN(d.getTime())).toBe(false);
  expect(d.toISOString().slice(0, 10)).toBe(NEWS_UPDATED);
  expect(d.getTime()).toBeLessThanOrEqual(Date.now() + 24 * 60 * 60 * 1000);
});

test('there are stories, and key figures have a value and a label', () => {
  expect(STORIES.length).toBeGreaterThan(0);
  expect(KEY_FIGURES.length).toBeGreaterThan(0);
  KEY_FIGURES.forEach((f) => {
    expect(filled(f.value)).toBe(true);
    expect(filled(f.label)).toBe(true);
  });
});

test('story ids are unique, lowercase and dashed', () => {
  const ids = STORIES.map((s) => s.id);
  expect(new Set(ids).size).toBe(ids.length);
  ids.forEach((id) => expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
});

test.each(STORIES.map((s) => [s.id, s]))('story %s is complete and sourced', (id, s) => {
  ['category', 'tag', 'date', 'title', 'summary'].forEach((k) => {
    expect(filled(s[k])).toBe(true);
  });
  expect(Array.isArray(s.sources)).toBe(true);
  expect(s.sources.length).toBeGreaterThan(0);
  s.sources.forEach((src) => {
    expect(filled(src.label)).toBe(true);
    expect(isHttpUrl(src.url)).toBe(true);
  });
});

test('at most one story is the lead', () => {
  expect(STORIES.filter((s) => s.lead).length).toBeLessThanOrEqual(1);
});

test('the what-to-watch list is an array of non-empty entries', () => {
  expect(Array.isArray(WATCH)).toBe(true);
  WATCH.forEach((w) => {
    expect(Object.values(w).some(filled)).toBe(true);
  });
});
