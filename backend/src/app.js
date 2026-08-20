import cors from 'cors';
import express from 'express';
import { randomUUID } from 'node:crypto';
import { pinoHttp } from 'pino-http';
import './db/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { ingestRouter } from './routes/ingest.routes.js';
import { itemsRouter } from './routes/items.routes.js';
import { queryRouter } from './routes/query.routes.js';
import { logger } from './utils/logger.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.headers['x-request-id'] || randomUUID(),
    })
  );

  app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

  app.use(ingestRouter);
  app.use(itemsRouter);
  app.use(queryRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
