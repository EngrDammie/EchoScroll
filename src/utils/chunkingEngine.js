const SENTENCE_REGEX = /(?<!\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|approx|dept|est|etc|govt|misc|mr|mrs|ms|dr|prof|sr|jr|st|vs|approx|dept|est|etc|govt|misc)\.)(?<=[.?!])\s+(?=[A-Z])/g;

const LINE_BREAK_REGEX = /\n\s*\n/g;

function normalizeWhitespace(text) {
  return text.replace(/\s+/g, ' ').trim();
}

export function chunkText(text) {
  const paragraphs = text
    .split(LINE_BREAK_REGEX)
    .map((p) => normalizeWhitespace(p))
    .filter((p) => p.length > 0);

  const sentences = [];

  for (const paragraph of paragraphs) {
    const rawSentences = paragraph
      .split(SENTENCE_REGEX)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (rawSentences.length === 0) continue;

    const merged = [];
    let buffer = '';

    for (const item of rawSentences) {
      const candidate = buffer ? buffer + ' ' + item : item;
      if (candidate.length < 30 && !/[.?!]$/.test(item)) {
        buffer = candidate;
      } else {
        merged.push(candidate);
        buffer = '';
      }
    }
    if (buffer) merged.push(buffer);

    sentences.push(...merged, '');
  }

  return sentences;
}
