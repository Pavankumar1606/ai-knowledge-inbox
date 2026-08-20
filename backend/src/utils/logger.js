import pino from 'pino';
import { env } from '../config/env.js';

// Plain JSON structured logs to stdout. Pipe through `pino-pretty` locally if
// you want colorized output; keeping it JSON-only avoids an extra prod dependency.
export const logger = pino({
  level: env.logLevel,
});
