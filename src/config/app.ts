import cors from 'cors';
import express, { Express, Request, Response } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { randomUUID } from 'node:crypto';
import { env } from './env';
import { errorHandler } from '../shared/presentation/http/errorHandler';
import { authRouter } from '../modules/auth/presentation/routes/auth.routes';
import { catalogRouter } from '../modules/catalog/presentation/routes/catalog.routes';
import { customerRouter } from '../modules/customers/presentation/routes/customer.routes';
import { orderRouter } from '../modules/orders/presentation/routes/order.routes';
import { stockRouter } from '../modules/stock/presentation/routes/stock.routes';
import { productionRouter } from '../modules/production/presentation/routes/production.routes';
import { notificationRouter } from '../modules/notifications/presentation/routes/notification.routes';
import { webhookRouter } from '../modules/webhooks/presentation/routes/webhook.routes';
import { userRateLimiter } from '../modules/shared/presentation/middlewares/userRateLimiter';
import { redisUserRateLimiter } from '../modules/shared/presentation/middlewares/redisUserRateLimiter';
import { metricsMiddleware, metricsEndpoint } from '../modules/shared/presentation/middlewares/metrics';
import { sanitizeInput } from '../modules/shared/presentation/middlewares/sanitize';
import { idempotency } from '../modules/shared/presentation/middlewares/idempotency';
import { setupSwagger } from './swagger';
import { logger } from '../shared/infrastructure/logger';
import { getHealthStatus } from '../shared/infrastructure/healthCheck';

export function createApp(): Express {
  const app = express();

  app.use((req: Request, _res: Response, next) => {
    req.requestId = randomUUID();
    next();
  });

  app.use((req: Request, res: Response, next) => {
    res.set('X-Request-Id', req.requestId || '');
    next();
  });

  app.use(
    helmet({
      contentSecurityPolicy: env.NODE_ENV === 'production'
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'"],
              imgSrc: ["'self'", 'data:', 'https:'],
              fontSrc: ["'self'", 'data:'],
              connectSrc: ["'self'"],
              frameAncestors: ["'none'"],
              baseUri: ["'self'"],
              formAction: ["'self'"],
            },
          }
        : false,
      hsts: env.NODE_ENV === 'production' ? { maxAge: 31536000, includeSubDomains: true } : false,
      crossOriginOpenerPolicy: { policy: 'same-origin' },
      crossOriginEmbedderPolicy: { policy: 'require-corp' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      hidePoweredBy: true,
    })
  );

  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()), credentials: true }));

  app.use((req: Request, res: Response, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      logger.info('HTTP request', {
        method: req.method,
        url: req.originalUrl || req.url,
        statusCode: res.statusCode,
        duration,
        requestId: req.requestId,
        userAgent: req.get('user-agent'),
        ip: req.ip,
      });
    });
    next();
  });

  app.use(express.json({ limit: '2mb' }));

  app.use(sanitizeInput);
  app.use(idempotency);

  app.use(metricsMiddleware);

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: env.RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, error: 'too_many_requests', message: 'Demasiadas solicitudes' },
    })
  );

  if (env.NODE_ENV === 'test') {
    app.use(userRateLimiter);
  } else {
    app.use(redisUserRateLimiter);
  }

  app.get('/health', async (_req: Request, res: Response) => {
    try {
      const health = await getHealthStatus();
      const statusCode = health.status === 'healthy' ? 200 : health.status === 'degraded' ? 503 : 503;
      res.status(statusCode).json({ success: statusCode === 200, data: health });
    } catch (error) {
      logger.error('Health check failed', { error: (error as Error).message });
      res.status(503).json({ success: false, data: { status: 'unhealthy', checks: {}, timestamp: new Date().toISOString() } });
    }
  });

  const allowedIps = new Set(env.METRICS_ALLOWED_IPS.split(',').map((ip) => ip.trim()));
  app.get('/metrics', (req: Request, res: Response) => {
    if (!allowedIps.has(req.ip || '')) {
      return res.status(403).json({ success: false, error: 'forbidden', message: 'Acceso denegado' });
    }
    return metricsEndpoint(req, res);
  });

  app.use('/api/v1/notifications', notificationRouter);
  app.use('/api/v1/webhooks', webhookRouter);

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/catalog', catalogRouter);
  app.use('/api/v1/customers', customerRouter);
  app.use('/api/v1/orders', orderRouter);
  app.use('/api/v1/stock', stockRouter);
  app.use('/api/v1/production', productionRouter);

  setupSwagger(app);

  app.use((_req, res) => {
    res.status(404).json({ success: false, error: 'not_found', message: 'Ruta no encontrada' });
  });

  app.use(errorHandler);

  return app;
}
