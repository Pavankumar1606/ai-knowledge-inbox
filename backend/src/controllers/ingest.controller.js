import { ingestNote, ingestUrl } from '../services/ingestion.service.js';

export async function handleIngest(req, res, next) {
  try {
    const payload = req.validated;
    const item = payload.type === 'note' ? await ingestNote(payload) : await ingestUrl(payload);

    req.log?.info?.({ itemId: item.id, sourceType: item.sourceType }, 'Item ingested');
    res.status(201).json({ item });
  } catch (error) {
    next(error);
  }
}
