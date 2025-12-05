import { ValidationError } from '../errors/index.js';

/**
 * Validate request query parameters
 */
export const validateQueryParams = (req, res, next) => {
  const { language, fork, visibility, minStars, sortBy, order, limit, cache } = req.query;

  try {
    // Validate fork parameter
    if (fork !== undefined && !['true', 'false'].includes(fork)) {
      throw new ValidationError('Fork parameter must be "true" or "false"', 'fork');
    }

    // Validate visibility parameter
    if (visibility !== undefined && !['public', 'private'].includes(visibility)) {
      throw new ValidationError('Visibility must be "public" or "private"', 'visibility');
    }

    // Validate minStars parameter
    if (minStars !== undefined) {
      const stars = parseInt(minStars);
      if (isNaN(stars) || stars < 0) {
        throw new ValidationError('minStars must be a positive number', 'minStars');
      }
    }

    // Validate sortBy parameter
    if (sortBy !== undefined) {
      const validSortFields = ['stars', 'forks', 'updated_at', 'created_at', 'name'];
      if (!validSortFields.includes(sortBy)) {
        throw new ValidationError(
          `sortBy must be one of: ${validSortFields.join(', ')}`,
          'sortBy'
        );
      }
    }

    // Validate order parameter
    if (order !== undefined && !['asc', 'desc'].includes(order)) {
      throw new ValidationError('order must be "asc" or "desc"', 'order');
    }

    // Validate limit parameter
    if (limit !== undefined) {
      const limitNum = parseInt(limit);
      if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
        throw new ValidationError('limit must be between 1 and 100', 'limit');
      }
    }

    // Validate cache parameter
    if (cache !== undefined && !['true', 'false'].includes(cache)) {
      throw new ValidationError('cache parameter must be "true" or "false"', 'cache');
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate username parameter
 */
export const validateUsername = (req, res, next) => {
  const { username, owner } = req.params;
  const usernameToValidate = username || owner;

  try {
    if (!usernameToValidate) {
      throw new ValidationError('Username is required', 'username');
    }

    if (typeof usernameToValidate !== 'string') {
      throw new ValidationError('Username must be a string', 'username');
    }

    if (usernameToValidate.length > 39 || !/^[a-zA-Z0-9-]+$/.test(usernameToValidate)) {
      throw new ValidationError(
        'Invalid GitHub username format (only alphanumeric and hyphens, max 39 chars)',
        'username'
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate repository name parameter
 */
export const validateRepoName = (req, res, next) => {
  const { repo } = req.params;

  try {
    if (!repo) {
      throw new ValidationError('Repository name is required', 'repo');
    }

    if (typeof repo !== 'string') {
      throw new ValidationError('Repository name must be a string', 'repo');
    }

    if (repo.length > 100) {
      throw new ValidationError('Repository name is too long (max 100 chars)', 'repo');
    }

    next();
  } catch (error) {
    next(error);
  }
};
/**
 * Validate repository ID parameter
 */
export const validateRepoId = (req, res, next) => {
  const { id } = req.params;
  try {
    if (!id) {
      throw new ValidationError('Repository ID is required', 'id');
    }

    const repoId = parseInt(id);
    if (isNaN(repoId) || repoId < 1) {
      throw new ValidationError('Repository ID must be a positive number', 'id');
    }

    next();
  } catch (error) {
    next(error);
  }
};
/**
 * Sanitize input to prevent XSS and injection attacks
 */
export const sanitizeInput = (req, res, next) => {
  // Sanitize query parameters
  if (req.query) {
    Object.keys(req.query).forEach(key => {
      if (typeof req.query[key] === 'string') {
        // Remove potentially dangerous characters
        req.query[key] = req.query[key]
          .replace(/[<>\"']/g, '')
          .trim();
      }
    });
  }
  // Sanitize params
  if (req.params) {
    Object.keys(req.params).forEach(key => {
      if (typeof req.params[key] === 'string') {
        req.params[key] = req.params[key]
          .replace(/[<>\"']/g, '')
          .trim();
      }
    });
  }

  next();
};