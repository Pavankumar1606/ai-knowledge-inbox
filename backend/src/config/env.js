import 'dotenv/config';

function toInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export const env = {
  port: toInt(process.env.PORT, 4000),
  logLevel: process.env.LOG_LEVEL || 'info',

  geminiApiKey: process.env.GEMINI_API_KEY || '',
  // Google periodically retires model names; "-latest" aliases float to a
  // current model instead of pinning to one that can disappear.
  geminiEmbeddingModel: process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001',
  geminiChatModel: process.env.GEMINI_CHAT_MODEL || 'gemini-flash-latest',

  databasePath: process.env.DATABASE_PATH || './data/inbox.db',

  chunkSizeChars: toInt(process.env.CHUNK_SIZE_CHARS, 800),
  chunkOverlapChars: toInt(process.env.CHUNK_OVERLAP_CHARS, 120),

  topKChunks: toInt(process.env.TOP_K_CHUNKS, 4),
};

export function assertProviderConfigured() {
  if (!env.geminiApiKey) {
    throw new Error(
      'GEMINI_API_KEY is required. Get a free key at https://aistudio.google.com/apikey and set it in .env.'
    );
  }
}
