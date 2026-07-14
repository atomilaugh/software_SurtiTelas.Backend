import { createApp } from './config/app';
import { env } from './config/env';
import { prisma } from './config/database';
import { redisClient, connectRedis } from './config/redis';
import { eventBus } from './shared/infrastructure/eventBus';
import { notificationSubscriber } from './modules/notifications/infrastructure/container/notificationContainer';
import { WebhookDispatcher } from './modules/webhooks/application/WebhookDispatcher';
import { PrismaWebhookSubscriptionRepository } from './modules/webhooks/infrastructure/repositories/PrismaWebhookSubscriptionRepository';
import { logger } from './shared/infrastructure/logger';

const app = createApp();

notificationSubscriber.register(eventBus);

const webhookRepo = new PrismaWebhookSubscriptionRepository(prisma);
const webhookDispatcher = new WebhookDispatcher(webhookRepo);
webhookDispatcher.dispatch.bind(webhookDispatcher);

const eventTypes = [
  'order.created',
  'order.status_updated',
  'order.delivered',
  'order.canceled',
  'stock.below_minimum',
  'production.completed',
];

for (const eventType of eventTypes) {
  eventBus.subscribe(eventType, (event) => {
    webhookDispatcher.dispatch(event).catch((err) => {
      logger.error(`[Webhook] Unhandled dispatch error for ${eventType}`, { error: (err as Error).message });
    });
  });
}

async function bootstrap() {
  await connectRedis();

  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 SurtiTelas API en http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  async function shutdown(signal: string) {
    logger.info(`${signal} recibido, cerrando servidor...`);

    server.close(async () => {
      try {
        await prisma.$disconnect();
        await redisClient.quit();
        logger.info('Conexiones cerradas correctamente');
        process.exit(0);
      } catch (err) {
        logger.error('Error durante el shutdown', { error: (err as Error).message });
        process.exit(1);
      }
    });
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap();

export { app };
