import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

async function callGemini(path, body) {
  const response = await fetch(`${BASE_URL}/${path}?key=${env.geminiApiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    logger.error({ status: response.status, data }, 'Gemini API request failed');
    throw AppError.upstream('Gemini API request failed', {
      status: response.status,
      message: data?.error?.message,
    });
  }

  return data;
}

export async function geminiEmbedBatch(texts) {
  const requests = texts.map((text) => ({
    model: `models/${env.geminiEmbeddingModel}`,
    content: { parts: [{ text }] },
  }));

  const data = await callGemini(`${env.geminiEmbeddingModel}:batchEmbedContents`, { requests });
  return data.embeddings.map((e) => e.values);
}

export async function geminiGenerateContent(prompt) {
  const data = await callGemini(`${env.geminiChatModel}:generateContent`, {
    contents: [{ parts: [{ text: prompt }] }],
  });

  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
  if (!text) {
    throw AppError.upstream('Gemini returned no content', { candidates: data.candidates });
  }
  return text;
}
