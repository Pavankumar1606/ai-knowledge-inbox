import { z } from 'zod';

export const ingestNoteSchema = z.object({
  type: z.literal('note'),
  content: z.string().trim().min(1, 'content must not be empty').max(50_000, 'content too long (max 50,000 chars)'),
});

export const ingestUrlSchema = z.object({
  type: z.literal('url'),
  url: z.string().trim().url('url must be a valid absolute URL'),
});

export function parseIngestPayload(body) {
  if (body?.type === 'note') return ingestNoteSchema.parse(body);
  if (body?.type === 'url') return ingestUrlSchema.parse(body);
  throw new Error('type must be "note" or "url"');
}
