import express from 'express';
import config from './config/config.js';
import apiRoutes from './routes/api.js';
import { helmetConfig } from './middleware/security.js';
import { corsMiddleware } from './middleware/cors.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './errors/index.js';
import { sanitizeInput } from './middleware/validators.js';

const app = express();
const PORT = config.server.port;

// Security Middleware
app.use(helmetConfig); // Security headers
app.use(corsMiddleware); // CORS configuration

// Body Parsing Middleware
app.use(express.json({ limit: '10mb' })); // Limit payload size
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(sanitizeInput);
app.use('/api', apiLimiter);

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.disable('x-powered-by');

if (config.server.environment === 'production') {
  app.set('trust proxy', 1);
}

const sendResponse = {
    name: 'GitHub API Integration',
    version: '1.0.0',
    description: 'Fetch and filter GitHub repository data with caching',
    endpoints: {
      repos: {
        'GET /api/repos/:username': 'Get all repositories for a user',
        'GET /api/repos/:username/id/:id': 'Get repository by ID',
        'GET /api/repos/:owner/:repo': 'Get specific repository details',
        'GET /api/search/repos/:username': 'Search repositories with filters'
      },
      cache: {
        'GET /api/cache/stats': 'Get cache statistics',
        'DELETE /api/cache': 'Clear all cache'
      },
      health: {
        'GET /api/health': 'Health check endpoint'
      }
    },
    filters: [
      'language - Filter by programming language',
      'fork - Filter by fork status (true/false)',
      'visibility - Filter by visibility (public/private)',
      'minStars - Filter by minimum stars',
      'search - Search in name and description',
      'sortBy - Sort by field (stars, forks, updated_at, etc.)',
      'order - Sort order (asc/desc)',
      'limit - Limit number of results',
      'cache - Use cache (true/false, default: true)'
    ],
    examples: [
      '/api/repos/microsoft?language=typescript&minStars=100&limit=5',
      '/api/repos/facebook/react',
      '/api/search/repos/google?search=machine learning&sortBy=stars&order=desc'
    ],
    security: {
      helmet: 'enabled',
      cors: 'enabled',
      rateLimit: '100 requests per 15 minutes',
      inputSanitization: 'enabled',
      requestSizeLimit: '10mb'
    }
  }

app.use('/api', apiRoutes);
app.get('/', (req, res) => {
  res.json(sendResponse);
});

app.use(notFoundHandler);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('🚀 GitHub API Integration Server');
  console.log('='.repeat(60));
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ Environment: ${config.server.environment}`);
  console.log(`✓ Cache TTL: ${config.cache.ttl}s`);
  console.log(`✓ API Docs: http://localhost:${PORT}/`);
  console.log('='.repeat(60));
  console.log('🔒 Security Features:');
  console.log('  ✓ Helmet (Security Headers)');
  console.log('  ✓ CORS Policy');
  console.log('  ✓ Rate Limiting (100 req/15min)');
  console.log('  ✓ Input Sanitization');
  console.log('  ✓ Request Size Limit (10MB)');
  console.log('='.repeat(60));
});

export default app;