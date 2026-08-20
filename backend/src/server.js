import { createApp } from './app.js';
import { assertProviderConfigured, env } from './config/env.js';
import { logger } from './utils/logger.js';

try {
  assertProviderConfigured();
} catch (error) {
  logger.error({ err: error }, 'Invalid configuration');
  process.exit(1);
}

const app = createApp();

app.listen(env.port, () => {
  logger.info({ port: env.port }, 'AI Knowledge Inbox backend listening');
});
