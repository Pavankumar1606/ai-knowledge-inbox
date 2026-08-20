import { createItemWithChunks } from '../db/itemsRepository.js';
import { AppError } from '../utils/AppError.js';
import { chunkText } from './chunking.service.js';
import { embedTexts } from './embedding.service.js';
import { fetchUrlContent } from './urlFetcher.service.js';

export async function ingestNote({ content }) {
  const chunkTexts = chunkText(content);
  if (chunkTexts.length === 0) {
    throw AppError.badRequest('Note content is empty after normalization');
  }

  const embeddings = await embedTexts(chunkTexts);
  const chunks = chunkTexts.map((text, i) => ({ text, embedding: embeddings[i] }));

  return createItemWithChunks({
    sourceType: 'note',
    title: null,
    sourceUrl: null,
    rawContent: content,
    chunks,
  });
}

export async function ingestUrl({ url }) {
  const { title, text } = await fetchUrlContent(url);

  const chunkTexts = chunkText(text);
  if (chunkTexts.length === 0) {
    throw AppError.badRequest('No content extracted from URL');
  }

  const embeddings = await embedTexts(chunkTexts);
  const chunks = chunkTexts.map((chunkContent, i) => ({ text: chunkContent, embedding: embeddings[i] }));

  return createItemWithChunks({
    sourceType: 'url',
    title,
    sourceUrl: url,
    rawContent: text,
    chunks,
  });
}
