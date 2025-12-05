import axios from 'axios';
import config from '../config/config.js';
import cacheService from './cacheService.js';
import { 
  APIError, 
  NetworkError, 
  TimeoutError, 
  NotFoundError,
  RateLimitError 
} from '../errors/index.js';

class GitHubService {
  constructor() {
    this.baseURL = config.github.apiUrl;
    this.timeout = config.github.timeout;
    this.axiosInstance = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        ...(config.github.token && { 'Authorization': `Bearer ${config.github.token}` })
      }
    });
  }

  async getUserRepositories(username, useCache = true) {
    const cacheKey = `repos_${username}`;
    
    if (useCache) {
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        console.log(`Cache hit for user: ${username}`);
        return cached;
      }
    }

    try {
      const response = await this.axiosInstance.get(`/users/${username}/repos`, {
        params: {
          per_page: 100,
          sort: 'updated'
        }
      });

      const repos = response.data;
      await cacheService.set(cacheKey, repos);
      
      return repos;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getRepository(owner, repo, useCache = true) {
    const cacheKey = `repo_${owner}_${repo}`;
    
    if (useCache) {
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        console.log(`Cache hit for repo: ${owner}/${repo}`);
        return cached;
      }
    }

    try {
      const response = await this.axiosInstance.get(`/repos/${owner}/${repo}`);
      const repoData = response.data;
      
      await cacheService.set(cacheKey, repoData);
      
      return repoData;
    } catch (error) {
      this.handleError(error);
    }
  }

  filterRepositories(repos, filters) {
    let filtered = [...repos];

    if (filters.language) {
      filtered = filtered.filter(repo => 
        repo.language && repo.language.toLowerCase() === filters.language.toLowerCase()
      );
    }

    if (filters.fork !== undefined) {
      const includeForks = filters.fork === 'true';
      filtered = filtered.filter(repo => repo.fork === includeForks);
    }

    if (filters.visibility) {
      filtered = filtered.filter(repo => 
        repo.private === (filters.visibility === 'private')
      );
    }

    if (filters.minStars) {
      const minStars = parseInt(filters.minStars);
      filtered = filtered.filter(repo => repo.stargazers_count >= minStars);
    }

    if (filters.sortBy) {
      const sortField = filters.sortBy;
      const order = filters.order === 'asc' ? 1 : -1;
      
      filtered.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];
        
        if (sortField === 'stars') {
          aVal = a.stargazers_count;
          bVal = b.stargazers_count;
        }
        
        if (typeof aVal === 'string') {
          return order * aVal.localeCompare(bVal);
        }
        
        return order * (aVal - bVal);
      });
    }

    if (filters.limit) {
      const limit = parseInt(filters.limit);
      filtered = filtered.slice(0, limit);
    }

    return filtered;
  }

  formatRepositoryList(repos) {
    return repos.map(repo => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      watchers: repo.watchers_count,
      open_issues: repo.open_issues_count,
      created_at: repo.created_at,
      updated_at: repo.updated_at,
      is_fork: repo.fork,
      is_private: repo.private
    }));
  }

  formatRepositoryDetail(repo) {
    return {
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      description: repo.description,
      url: repo.html_url,
      homepage: repo.homepage,
      language: repo.language,
      size: repo.size,
      default_branch: repo.default_branch,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      watchers: repo.watchers_count,
      open_issues: repo.open_issues_count,
      created_at: repo.created_at,
      updated_at: repo.updated_at,
      pushed_at: repo.pushed_at,
      is_fork: repo.fork,
      is_private: repo.private,
      license: repo.license?.name || null,
      topics: repo.topics || [],
      owner: {
        username: repo.owner.login,
        url: repo.owner.html_url,
        avatar: repo.owner.avatar_url
      }
    };
  }

  handleError(error) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      throw new TimeoutError('Request timeout - GitHub API took too long to respond');
    }

    if (!error.response) {
      throw new NetworkError('Network error - Could not connect to GitHub API');
    }

    const { status, data } = error.response;

    switch (status) {
      case 404:
        throw new NotFoundError(data.message || 'Resource not found');
      case 403:
        if (data.message?.includes('rate limit')) {
          const retryAfter = error.response.headers['x-ratelimit-reset'];
          throw new RateLimitError(
            'GitHub API rate limit exceeded',
            retryAfter
          );
        }
        throw new APIError('Access forbidden', status);
      case 401:
        throw new APIError('Unauthorized - Invalid GitHub token', status);
      default:
        throw new APIError(
          data.message || 'GitHub API error',
          status
        );
    }
  }
}

export default new GitHubService();
