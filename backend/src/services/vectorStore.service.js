import { listAllChunksWithEmbeddings } from '../db/itemsRepository.js';

function cosineSimilarity(a, b) {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

/**
 * Naive in-memory k-NN over every chunk's embedding, loaded fresh from
 * SQLite on each query (brute-force cosine similarity, O(n) per query).
 * Fine at hundreds/low-thousands of chunks. See README "What breaks at
 * scale" for what replaces this (pgvector/FAISS/HNSW + persistent index).
 */
export function retrieveTopChunks(queryEmbedding, topK) {
  const chunks = listAllChunksWithEmbeddings();

  const scored = chunks.map((chunk) => ({
    ...chunk,
    score: cosineSimilarity(queryEmbedding, chunk.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}
