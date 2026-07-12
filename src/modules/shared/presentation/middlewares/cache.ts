import { Request, Response, NextFunction } from 'express';
import { redisClient } from '../../../../config/redis';

export async function cacheMiddleware(ttlMs: number) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!redisClient.isReady) {
        return next();
      }

      const key = `cache:${req.method}:${req.originalUrl}`;
      const cached = await redisClient.get(key);

      if (cached) {
        return res.status(200).json(JSON.parse(cached));
      }

      const originalJson = res.json.bind(res);
      res.json = (body: unknown) => {
        redisClient.setEx(key, Math.floor(ttlMs / 1000), JSON.stringify(body)).catch(() => {});
        return originalJson(body);
      };

      next();
    } catch {
      next();
    }
  };
}

export async function clearCache(pattern?: string) {
  try {
    if (!redisClient.isReady) return;

    if (!pattern) {
      const keys = await redisClient.keys('cache:*');
      if (keys.length) await redisClient.del(keys);
      return;
    }
    const keys = await redisClient.keys(`cache:*${pattern}*`);
    if (keys.length) await redisClient.del(keys);
  } catch (error) {
    console.error('Error clearing cache:', error);
  }
}
