import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

/**
 * Wraps a parser function (throws on invalid input) and attaches the parsed,
 * validated value to req.validated - so controllers never touch req.body
 * directly and never re-validate.
 */
export function validateBody(parser) {
  return (req, res, next) => {
    try {
      req.validated = parser(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(AppError.badRequest('Invalid request body', error.flatten()));
      }
      return next(AppError.badRequest(error.message));
    }
  };
}
