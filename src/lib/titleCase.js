/* Title Case for headlines that come from the data files, so weekly news
   entries match the site's headings however they were typed. Words that
   already contain a capital or a digit are left alone. */

const SMALL = new Set([
  'a', 'an', 'the', 'and', 'but', 'or', 'nor', 'for', 'of', 'in', 'on', 'at', 'to', 'by', 'as', 'per', 'via', 'v.', 'vs.',
]);

export function titleCase(text) {
  const words = text.split(' ');
  return words
    .map((word, i) => {
      const starts = i === 0 || /[:;.?!]$/.test(words[i - 1].replace(/^vs?\.$/, ''));
      if (/[A-Z0-9]/.test(word)) return word;
      if (SMALL.has(word) && !starts && i < words.length - 1) return word;
      return word
        .split('-')
        .map((part, j) => (j > 0 && SMALL.has(part) ? part : part.replace(/[a-z]/, (c) => c.toUpperCase())))
        .join('-');
    })
    .join(' ');
}
