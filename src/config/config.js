import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const config = {
  github: {
    apiUrl: process.env.GITHUB_API_BASE_URL || 'https://api.github.com',
    token: process.env.GITHUB_TOKEN || '',
    timeout: 10000, // 10 seconds
    maxRetries: 3
  },
  server: {
    port: process.env.PORT || 3000,
    environment: process.env.NODE_ENV || 'development'
  },
  cache: {
    ttl: parseInt(process.env.CACHE_TTL) || 3600, // 1 hour in seconds
    dir: process.env.CACHE_DIR || path.join(__dirname, '../../data/cache')
  }
};

export default config;