import { createClient, RedisClientType } from 'redis';
import { env } from './env';
import { logger } from '../shared/infrastructure/logger';

export const redisClient: RedisClientType = createClient({
  url: env.REDIS_URL,
});

redisClient.on('error', (err) => {
  logger.error('Redis Client Error', { error: err.message });
});

redisClient.on('connect', () => {
  logger.info('Redis connected');
});

export async function connectRedis(): Promise<void> {
  try {
    await redisClient.connect();
  } catch (err) {
    logger.error('Failed to connect to Redis', { error: (err as Error).message });
  }
}

export default redisClient;
