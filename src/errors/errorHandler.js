import {
  APIError,
  NetworkError,
  TimeoutError,
  ValidationError,
  AuthenticationError,
  RateLimitError,
  NotFoundError
} from './customErrors.js';

export const errorHandler = (err, req, res, next) => {
  console.error('Error occurred:', {
    name: err.name,
    message: err.message,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  if (err instanceof ValidationError) {
    return res.status(err.statusCode).json(err.toJSON());
  }

  if (err instanceof AuthenticationError) {
    return res.status(err.statusCode).json(err.toJSON());
  }

  if (err instanceof RateLimitError) {
    if (err.retryAfter) {
      res.set('Retry-After', err.retryAfter);
    }
    return res.status(err.statusCode).json(err.toJSON());
  }

  if (err instanceof NotFoundError) {
    return res.status(err.statusCode).json(err.toJSON());
  }

  if (err instanceof TimeoutError) {
    return res.status(err.statusCode).json(err.toJSON());
  }

  if (err instanceof NetworkError) {
    return res.status(err.statusCode).json(err.toJSON());
  }

  if (err instanceof APIError) {
    return res.status(err.statusCode).json(err.toJSON());
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: 'Bad Request',
      message: 'Invalid JSON in request body',
      timestamp: new Date().toISOString()
    });
  }

  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal Server Error' 
    : err.message || 'An unexpected error occurred';

  res.status(statusCode).json({
    success: false,
    error: err.name || 'InternalServerError',
    message: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
    timestamp: new Date().toISOString()
  });
};

export const notFoundHandler = (req, res, next) => {
  const error = new NotFoundError(
    `Route ${req.method} ${req.url} not found`,
    req.url
  );
  next(error);
};

export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};