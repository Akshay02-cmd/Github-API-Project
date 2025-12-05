import cacheService from '../services/cacheService.js';
import StatusCode from 'http-status-codes'

/*
 CacheController - Handles cache management operations
 */
class CacheController {
  /**
    Get cache statistics
    GET /api/cache/stats
   */
  async getStats(req, res) {
    try {
      const stats = await cacheService.getStats();
      
      res.json({
        success: true,
        data: {
          ...stats,
          ttl: `${Math.floor(cacheService.ttl / 1000)}s`,
          directory: cacheService.cacheDir
        }
      });
    } catch (error) {
      res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: 'Failed to retrieve cache statistics',
        message: error.message
      });
    }
  }

  /**
    Clear all cache
     DELETE /api/cache
   */
  async clearCache(req, res) {
    try {
      const deletedCount = await cacheService.clear();
      
      res.json({
        success: true,
        message: 'Cache cleared successfully',
        deletedFiles: deletedCount
      });
    } catch (error) {
      res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: 'Failed to clear cache',
        message: error.message
      });
    }
  }
}

export default new CacheController();