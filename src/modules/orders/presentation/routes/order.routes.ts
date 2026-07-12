import { Router } from 'express';
import { asyncHandler } from '../../../../shared/presentation/http/asyncHandler';
import { authenticate } from '../../../auth/presentation/middlewares/authenticate';
import { requirePermission, requireRole } from '../../../auth/presentation/middlewares/authorize';
import * as controller from '../controllers/order.controller';

export const orderRouter = Router();

orderRouter.use(authenticate);
orderRouter.get('/', requirePermission('orders:read'), asyncHandler(controller.getOrders));
orderRouter.get('/me', requireRole('CLIENTE'), asyncHandler(controller.getOrdersMe));
orderRouter.get('/:id', requirePermission('orders:read'), asyncHandler(controller.getOrderById));
orderRouter.post('/', requirePermission('orders:create'), asyncHandler(controller.createOrder));
orderRouter.patch(
  '/:id/status',
  requirePermission('orders:update'),
  asyncHandler(controller.updateOrderStatus)
);
orderRouter.post(
  '/:id/domiciliario',
  requireRole('ADMIN'),
  asyncHandler(controller.assignDomiciliario)
);
