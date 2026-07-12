import { Router } from 'express';
import { asyncHandler } from '../../../../shared/presentation/http/asyncHandler';
import { authenticate } from '../../../auth/presentation/middlewares/authenticate';
import { requirePermission } from '../../../auth/presentation/middlewares/authorize';
import * as controller from '../controllers/production.controller';

export const productionRouter = Router();

productionRouter.use(authenticate);

productionRouter.get('/workshops', requirePermission('production:read'), asyncHandler(controller.listWorkshops));
productionRouter.post('/workshops', requirePermission('production:create'), asyncHandler(controller.createWorkshop));
productionRouter.patch('/workshops/:id', requirePermission('production:update'), asyncHandler(controller.updateWorkshop));

productionRouter.get('/orders', requirePermission('production:read'), asyncHandler(controller.listProductionOrders));
productionRouter.post('/orders', requirePermission('production:create'), asyncHandler(controller.createProductionOrder));
productionRouter.post('/orders/:id/workshop', requirePermission('production:update'), asyncHandler(controller.assignToWorkshop));
productionRouter.patch('/orders/:id/progress', requirePermission('production:update'), asyncHandler(controller.updateProgress));
productionRouter.post('/orders/:id/complete', requirePermission('production:update'), asyncHandler(controller.completeProduction));

productionRouter.get('/alerts', requirePermission('production:read'), asyncHandler(controller.getProductionAlerts));
