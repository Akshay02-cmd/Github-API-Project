import rateLimit from 'express-rate-limit';
import { RateLimitError } from '../errors/index.js';

/**
 * General API Rate Limiter
 * 100 requests per 15 minutes per IP
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'RateLimitError',
    message: 'Too many requests from this IP, please try again after 15 minutes',
    statusCode: 429
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  handler: (req, res) => {
    const error = new RateLimitError(
      'Too many requests from this IP, please try again after 15 minutes',
      '900' // 15 minutes in seconds
    );
    res.status(429).json(error.toJSON());
  }
});

/**
 * Strict Rate Limiter for resource-intensive endpoints
 * 20 requests per 15 minutes per IP
 */
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 requests per windowMs
  message: {
    success: false,
    error: 'RateLimitError',
    message: 'Too many requests to this endpoint, please try again after 15 minutes',
    statusCode: 429
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const error = new RateLimitError(
      'Too many requests to this endpoint, please try again after 15 minutes',
      '900'
    );
    res.status(429).json(error.toJSON());
  }
});

/**
 * Cache Clear Rate Limiter
 * 5 requests per hour per IP
 */
export const cacheClearLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 cache clears per hour
  message: {
    success: false,
    error: 'RateLimitError',
    message: 'Too many cache clear requests, please try again after 1 hour',
    statusCode: 429
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    const error = new RateLimitError(
      'Too many cache clear requests, please try again after 1 hour',
      '3600' // 1 hour in seconds
    );
    res.status(429).json(error.toJSON());
  }
});