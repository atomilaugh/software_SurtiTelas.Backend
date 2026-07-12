import { Router } from 'express';
import { asyncHandler } from '../../../../shared/presentation/http/asyncHandler';
import { authenticate } from '../../../auth/presentation/middlewares/authenticate';
import { requirePermission } from '../../../auth/presentation/middlewares/authorize';
import * as controller from '../controllers/stock.controller';

export const stockRouter = Router();

stockRouter.use(authenticate);

stockRouter.get('/suppliers', requirePermission('stock:read'), asyncHandler(controller.listSuppliers));
stockRouter.post('/suppliers', requirePermission('stock:create'), asyncHandler(controller.createSupplier));
stockRouter.patch('/suppliers/:id', requirePermission('stock:update'), asyncHandler(controller.updateSupplier));

stockRouter.get('/raw-materials', requirePermission('stock:read'), asyncHandler(controller.listRawMaterials));
stockRouter.post('/raw-materials', requirePermission('stock:create'), asyncHandler(controller.createRawMaterial));
stockRouter.patch('/raw-materials/:id', requirePermission('stock:update'), asyncHandler(controller.updateRawMaterial));

stockRouter.post('/movements', requirePermission('stock:move'), asyncHandler(controller.registerMovement));
stockRouter.get('/movements', requirePermission('stock:read'), asyncHandler(controller.listMovements));

stockRouter.get('/alerts', requirePermission('stock:read'), asyncHandler(controller.getStockAlerts));
