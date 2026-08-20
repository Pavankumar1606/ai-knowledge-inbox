import { randomUUID } from 'node:crypto';
import { db } from './index.js';

const insertItemStmt = db.prepare(`
  INSERT INTO items (id, source_type, title, source_url, raw_content, created_at)
  VALUES (@id, @sourceType, @title, @sourceUrl, @rawContent, @createdAt)
`);

const insertChunkStmt = db.prepare(`
  INSERT INTO chunks (id, item_id, chunk_index, text, embedding, created_at)
  VALUES (@id, @itemId, @chunkIndex, @text, @embedding, @createdAt)
`);

const listItemsStmt = db.prepare(`
  SELECT id, source_type AS sourceType, title, source_url AS sourceUrl,
         raw_content AS rawContent, created_at AS createdAt
  FROM items
  ORDER BY created_at DESC
`);

const getItemStmt = db.prepare(`
  SELECT id, source_type AS sourceType, title, source_url AS sourceUrl,
         raw_content AS rawContent, created_at AS createdAt
  FROM items WHERE id = ?
`);

const listAllChunksStmt = db.prepare(`
  SELECT c.id, c.item_id AS itemId, c.chunk_index AS chunkIndex, c.text, c.embedding,
         i.source_type AS sourceType, i.title, i.source_url AS sourceUrl
  FROM chunks c
  JOIN items i ON i.id = c.item_id
`);

export function createItemWithChunks({ sourceType, title, sourceUrl, rawContent, chunks }) {
  const id = randomUUID();
  const createdAt = new Date().toISOString();

  const insertAll = db.transaction(() => {
    insertItemStmt.run({ id, sourceType, title: title ?? null, sourceUrl: sourceUrl ?? null, rawContent, createdAt });
    chunks.forEach((chunk, index) => {
      insertChunkStmt.run({
        id: randomUUID(),
        itemId: id,
        chunkIndex: index,
        text: chunk.text,
        embedding: JSON.stringify(chunk.embedding),
        createdAt,
      });
    });
  });
  insertAll();

  return getItemStmt.get(id);
}

export function listItems() {
  return listItemsStmt.all();
}

export function getItem(id) {
  return getItemStmt.get(id);
}

export function listAllChunksWithEmbeddings() {
  return listAllChunksStmt.all().map((row) => ({
    ...row,
    embedding: JSON.parse(row.embedding),
  }));
}
