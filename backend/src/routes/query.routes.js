import { Router } from 'express';
import { handleQuery } from '../controllers/query.controller.js';
import { validateBody } from '../middleware/validate.js';
import { querySchema } from '../schemas/query.schema.js';

export const queryRouter = Router();

queryRouter.post('/query', validateBody((body) => querySchema.parse(body)), handleQuery);
