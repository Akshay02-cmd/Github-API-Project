
# GitHub API Integration - GLOBAL TREND Internship Assignment

A robust Node.js application that fetches and filters GitHub repository data using the GitHub REST API, with comprehensive caching, error handling, and both CLI and REST API interfaces.

## 📋 Assignment Requirements

✅ **Fetches data from 2+ GitHub API endpoints:**
- `/users/{username}/repos` - Get user repositories
- `/repos/{owner}/{repo}` - Get specific repository details


```
github-api-project/
├── src/
│   ├── config/
│   │   └── config.js              # Configuration management
│   ├── services/
│   │   ├── githubService.js       # GitHub API integration & business logic
│   │   └── cacheService.js        # File-based caching system
│   ├── controllers/
│   │   ├── repositoryController.js # Repository request handlers
│   │   └── cacheController.js      # Cache management handlers
│   ├── routes/
│   │   └── api.js                 # API route definitions
│   ├── middleware/
│   │   ├── security.js            # Helmet security configuration
│   │   ├── cors.js                # CORS policy configuration
│   │   ├── rateLimiter.js         # Rate limiting middleware
│   │   └── validators.js          # Input validation & sanitization
│   ├── errors/
│   │   ├── customErrors.js        # Custom error classes
│   │   ├── errorHandler.js        # Centralized error handling
│   │   └── index.js               # Error exports
│   ├── examples/
│   │   └── errorHandling.js       # Error handling examples
│   ├── index.js                   # Main entry point (mode selector)
│   ├── server.js                  # Express REST API server
│   └── cli.js                     # Command-line interface
├── data/
│   └── cache/                     # Cached API responses (auto-generated)
├── .env                           # Environment configuration
├── .env.example                   # Environment template
├── .gitignore
├── package.json
└── README.md
```