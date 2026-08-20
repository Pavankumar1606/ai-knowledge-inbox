import { Router } from 'express';
import { handleIngest } from '../controllers/ingest.controller.js';
import { validateBody } from '../middleware/validate.js';
import { parseIngestPayload } from '../schemas/ingest.schema.js';

export const ingestRouter = Router();

ingestRouter.post('/ingest', validateBody(parseIngestPayload), handleIngest);
