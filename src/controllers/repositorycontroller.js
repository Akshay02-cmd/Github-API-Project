import githubService from '../services/githubService.js';
import { 
  APIError, 
  NetworkError, 
  TimeoutError, 
  ValidationError,
  NotFoundError,
  RateLimitError
} from '../errors/index.js';
import StatusCode from 'http-status-codes'

/**
 * RepositoryController - Handles HTTP requests for repository operations
 */
class RepositoryController {
  /**
   * Get repositories for a user with optional filters
   * GET /api/repos/:username
   */
  async getUserRepos(req, res) {
    try {
      const { username } = req.params;
      const filters = req.query;
      const useCache = req.query.cache !== 'false';

      // Fetch repositories
      const repos = await githubService.getUserRepositories(username, useCache);

      // Apply filters
      const filtered = githubService.filterRepositories(repos, filters);

      // Format response
      const formatted = githubService.formatRepositoryList(filtered);

      res.json({
        success: true,
        count: formatted.length,
        total: repos.length,
        filters: filters,
        data: formatted
      });

    } catch (error) {
      this.handleError(error, res);
    }
  }

  /**
   * Get specific repository details
   * GET /api/repos/:owner/:repo
   */
  async getRepoDetails(req, res) {
    try {
      const { owner, repo } = req.params;
      const useCache = req.query.cache !== 'false';

      const repoData = await githubService.getRepository(owner, repo, useCache);

      const formatted = githubService.formatRepositoryDetail(repoData);

      res.json({
        success: true,
        data: formatted
      });

    } catch (error) {
      this.handleError(error, res);
    }
  }

  async searchRepos(req, res) {
    try {
      const { username } = req.params;
      const filters = req.query;
      const useCache = req.query.cache !== 'false';

      const repos = await githubService.getUserRepositories(username, useCache);
      const filtered = githubService.filterRepositories(repos, filters);
      const formatted = githubService.formatRepositoryList(filtered);

      res.json({
        success: true,
        query: filters,
        results: formatted.length,
        data: formatted
      });

    } catch (error) {
      this.handleError(error, res);
    }
  }

  async getRepoById(req, res) {
    try {
      const { username, id } = req.params;
      const repoId = parseInt(id);
      const useCache = req.query.cache !== 'false';
      if (isNaN(repoId)) {
        throw new ValidationError('Invalid repository ID', 'id');
      }
      const repos = await githubService.getUserRepositories(username, useCache);
      const repo = repos.find(r => r.id === repoId);
      if (!repo) {
        throw new NotFoundError('Repository not found with the given ID', 'repository');
      }
      const formatted = githubService.formatRepositoryDetail(repo);
      res.json({
        success: true,
        data: formatted
      })
    } catch (error) {
      this.handleError(error, res);
    }
  }

  handleError(error, res) {
    console.error('Error:', error.message);

    if (error instanceof ValidationError) {
      return res.status(error.statusCode).json(error.toJSON());
    }
    if (error instanceof NotFoundError) {
      return res.status(error.statusCode).json(error.toJSON());
    }
    if (error instanceof RateLimitError) {
      if (error.retryAfter) {
        res.set('Retry-After', error.retryAfter);
      }
      return res.status(error.statusCode).json(error.toJSON());
    }
    if (error instanceof TimeoutError) {
      return res.status(error.statusCode).json(error.toJSON());
    }
    if (error instanceof NetworkError) {
      return res.status(error.statusCode).json(error.toJSON());
    }
    if (error instanceof APIError) {
      return res.status(error.statusCode).json(error.toJSON());
    }
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
      timestamp: new Date().toISOString()
    });
  }
}

export default new RepositoryController();