import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: `No route: ${req.method} ${req.path}` } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : 500;

  logger.error(
    { err, statusCode, path: req.path, method: req.method, reqId: req.id },
    isAppError ? 'Handled request error' : 'Unhandled server error'
  );

  res.status(statusCode).json({
    error: {
      message: isAppError ? err.message : 'Internal server error',
      ...(isAppError && err.details ? { details: err.details } : {}),
    },
  });
}
