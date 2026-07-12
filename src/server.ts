import { createApp } from './config/app';
import { env } from './config/env';
import { eventBus } from './modules/orders/infrastructure/container/orderContainer';
import { notificationSubscriber } from './modules/notifications/infrastructure/container/notificationContainer';

const app = createApp();

notificationSubscriber.register(eventBus);

app.listen(env.PORT, () => {
  console.log(`🚀 SurtiTelas API en http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

export { app };
