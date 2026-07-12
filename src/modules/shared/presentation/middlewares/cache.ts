import { Request, Response, NextFunction } from 'express';

type CacheEntry = { data: unknown; expiresAt: number };
const cache = new Map<string, CacheEntry>();

export function cacheMiddleware(ttlMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.method}:${req.originalUrl}`;
    const entry = cache.get(key);

    if (entry && Date.now() < entry.expiresAt) {
      return res.status(200).json(entry.data);
    }

    const originalJson = res.json.bind(res);
    res.json = (body: unknown) => {
      cache.set(key, { data: body, expiresAt: Date.now() + ttlMs });
      return originalJson(body);
    };

    next();
  };
}

export function clearCache(pattern?: string) {
  if (!pattern) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key);
    }
  }
}
