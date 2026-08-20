import { env } from '../config/env.js';

/**
 * Fixed-size character chunking with overlap, snapped to sentence boundaries
 * when possible. Simple and predictable rather than "smart": good enough for
 * short notes/articles at this scale, and easy to reason about. See README
 * for the tradeoffs against token-aware or semantic chunking.
 */
export function chunkText(text, { chunkSizeChars = env.chunkSizeChars, overlapChars = env.chunkOverlapChars } = {}) {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= chunkSizeChars) return [normalized];

  const chunks = [];
  let start = 0;

  while (start < normalized.length) {
    let end = Math.min(start + chunkSizeChars, normalized.length);

    if (end < normalized.length) {
      const lastSentenceEnd = normalized.lastIndexOf('. ', end);
      if (lastSentenceEnd > start + chunkSizeChars * 0.5) {
        end = lastSentenceEnd + 1;
      }
    }

    chunks.push(normalized.slice(start, end).trim());
    if (end >= normalized.length) break;
    start = end - overlapChars;
  }

  return chunks.filter(Boolean);
}
