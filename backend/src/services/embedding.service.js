import { geminiEmbedBatch } from './geminiClient.js';

/**
 * @param {string[]} texts
 * @returns {Promise<number[][]>}
 */
export async function embedTexts(texts) {
  return geminiEmbedBatch(texts);
}

export async function embedQuery(text) {
  const [embedding] = await embedTexts([text]);
  return embedding;
}
