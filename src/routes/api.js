import express from 'express';
import repositoryController from '../controllers/repositoryController.js';
import cacheController from '../controllers/cacheController.js';
import { 
  validateQueryParams, 
  validateUsername, 
  validateRepoName,
  validateRepoId 
} from '../middleware/validators.js';
import { strictLimiter, cacheClearLimiter } from '../middleware/rateLimiter.js';
import { asyncHandler } from '../errors/index.js';

const router = express.Router();

// Repository routes with validation
router.get(
  '/repos/:username', 
  validateUsername,
  validateQueryParams,
  asyncHandler(repositoryController.getUserRepos.bind(repositoryController))
);

router.get(
  '/repos/:username/id/:id', 
  validateUsername,
  validateRepoId,
  validateQueryParams,
  asyncHandler(repositoryController.getRepoById.bind(repositoryController))
);

router.get(
  '/repos/:owner/:repo', 
  validateUsername,
  validateRepoName,
  validateQueryParams,
  asyncHandler(repositoryController.getRepoDetails.bind(repositoryController))
);

router.get(
  '/search/repos/:username', 
  validateUsername,
  validateQueryParams,
  strictLimiter, // More restrictive rate limit for search
  asyncHandler(repositoryController.searchRepos.bind(repositoryController))
);

// Cache management routes
router.get(
  '/cache/stats', 
  asyncHandler(cacheController.getStats.bind(cacheController))
);

router.delete(
  '/cache', 
  cacheClearLimiter, // Limit cache clear operations
  asyncHandler(cacheController.clearCache.bind(cacheController))
);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

export default router;