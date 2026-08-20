import { env } from '../config/env.js';
import { embedQuery } from './embedding.service.js';
import { generateAnswer } from './llm.service.js';
import { retrieveTopChunks } from './vectorStore.service.js';

export async function answerQuestion(question) {
  const queryEmbedding = await embedQuery(question);
  const topChunks = retrieveTopChunks(queryEmbedding, env.topKChunks);

  const answer = await generateAnswer(question, topChunks);

  const sources = topChunks.map((chunk) => ({
    itemId: chunk.itemId,
    sourceType: chunk.sourceType,
    title: chunk.title,
    sourceUrl: chunk.sourceUrl,
    snippet: chunk.text.slice(0, 300),
    score: Number(chunk.score.toFixed(4)),
  }));

  return { answer, sources };
}
