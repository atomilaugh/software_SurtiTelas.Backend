import { Router } from 'express';
import { asyncHandler } from '../../../../shared/presentation/http/asyncHandler';
import { authenticate } from '../../../auth/presentation/middlewares/authenticate';
import * as controller from '../controllers/notification.controller';

export const notificationRouter = Router();

notificationRouter.use(authenticate);
notificationRouter.get('/', asyncHandler(controller.getNotifications));
notificationRouter.patch('/:id/read', asyncHandler(controller.markAsRead));
