import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class CacheService {
  constructor() {
    this.cacheDir = path.join(__dirname, '../../.cache');
    this.ttl = 5 * 60 * 1000; // 5 minutes
    this.initCache();
  }

  async initCache() {
    try {
      await fs.mkdir(this.cacheDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create cache directory:', error);
    }
  }

  getCachePath(key) {
    const safeKey = key.replace(/[^a-z0-9_-]/gi, '_');
    return path.join(this.cacheDir, `${safeKey}.json`);
  }

  async get(key) {
    try {
      const cachePath = this.getCachePath(key);
      const data = await fs.readFile(cachePath, 'utf8');
      const { value, timestamp } = JSON.parse(data);

      if (Date.now() - timestamp > this.ttl) {
        await this.delete(key);
        return null;
      }

      return value;
    } catch (error) {
      return null;
    }
  }

  async set(key, value) {
    try {
      const cachePath = this.getCachePath(key);
      const data = {
        value,
        timestamp: Date.now()
      };
      await fs.writeFile(cachePath, JSON.stringify(data), 'utf8');
    } catch (error) {
      console.error('Failed to write cache:', error);
    }
  }

  async delete(key) {
    try {
      const cachePath = this.getCachePath(key);
      await fs.unlink(cachePath);
    } catch (error) {
      // File doesn't exist, ignore
    }
  }

  async clear() {
    try {
      const files = await fs.readdir(this.cacheDir);
      await Promise.all(
        files.map(file => fs.unlink(path.join(this.cacheDir, file)))
      );
      return files.length;
    } catch (error) {
      console.error('Failed to clear cache:', error);
      return 0;
    }
  }

  async getStats() {
    try {
      const files = await fs.readdir(this.cacheDir);
      const stats = await Promise.all(
        files.map(async file => {
          const filePath = path.join(this.cacheDir, file);
          const stat = await fs.stat(filePath);
          return stat.size;
        })
      );

      const totalSize = stats.reduce((sum, size) => sum + size, 0);

      return {
        entries: files.length,
        size: totalSize,
        sizeFormatted: this.formatBytes(totalSize)
      };
    } catch (error) {
      return {
        entries: 0,
        size: 0,
        sizeFormatted: '0 B'
      };
    }
  }

  formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}

export default new CacheService();
