import { geminiGenerateContent } from './geminiClient.js';

function buildGroundedPrompt(question, chunks) {
  if (chunks.length === 0) {
    return `The user has no saved content yet. Politely say there is nothing saved to answer "${question}" from, and suggest they add a note or URL first.`;
  }

  const context = chunks
    .map((chunk, i) => `[Source ${i + 1}] ${chunk.title || chunk.sourceUrl || 'note'}:\n${chunk.text}`)
    .join('\n\n');

  return [
    'You are a precise assistant answering only from the provided context.',
    'Answer the question using ONLY the context below. If the context does not contain the answer, say so plainly.',
    'Cite sources inline using the [Source N] markers that correspond to the context blocks.',
    '',
    `Context:\n${context}`,
    '',
    `Question: ${question}`,
  ].join('\n');
}

export async function generateAnswer(question, chunks) {
  const prompt = buildGroundedPrompt(question, chunks);
  const text = await geminiGenerateContent(prompt);
  return text.trim();
}
