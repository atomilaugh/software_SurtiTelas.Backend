import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './env';
import { errorHandler } from '../shared/presentation/http/errorHandler';
import { authRouter } from '../modules/auth/presentation/routes/auth.routes';
import { catalogRouter } from '../modules/catalog/presentation/routes/catalog.routes';
import { customerRouter } from '../modules/customers/presentation/routes/customer.routes';
import { orderRouter } from '../modules/orders/presentation/routes/order.routes';
import { stockRouter } from '../modules/stock/presentation/routes/stock.routes';
import { productionRouter } from '../modules/production/presentation/routes/production.routes';
import { notificationRouter } from '../modules/notifications/presentation/routes/notification.routes';
import { healthRouter } from '../modules/health/presentation/routes/health.routes';
import { userRateLimiter } from '../modules/shared/presentation/middlewares/userRateLimiter';
import { metricsMiddleware, metricsEndpoint } from '../modules/shared/presentation/middlewares/metrics';
import { setupSwagger } from './swagger';

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()), credentials: true }));
  app.use(morgan(env.NODE_ENV === 'test' ? 'tiny' : 'combined'));
  app.use(express.json({ limit: '2mb' }));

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

  app.use(userRateLimiter);

  app.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
  app.get('/metrics', metricsEndpoint);

  app.use('/api/v1/notifications', notificationRouter);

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
