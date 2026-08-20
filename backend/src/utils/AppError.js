export class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(message, 400, details);
  }

  static notFound(message) {
    return new AppError(message, 404);
  }

  static upstream(message, details) {
    return new AppError(message, 502, details);
  }
}
