import { Router } from 'express';
import { asyncHandler } from '../../../../shared/presentation/http/asyncHandler';
import { authenticate } from '../../../auth/presentation/middlewares/authenticate';
import { requirePermission, requireRole } from '../../../auth/presentation/middlewares/authorize';
import { cacheMiddleware } from '../../../../modules/shared/presentation/middlewares/cache';
import type { Request, Response, NextFunction } from 'express';
import * as controller from '../controllers/catalog.controller';

export const catalogRouter = Router();

const cache60s = async (req: Request, res: Response, next: NextFunction) => {
  const middleware = await cacheMiddleware(60_000);
  return middleware(req, res, next);
};

catalogRouter.get('/products', cache60s, asyncHandler(controller.listProducts));
catalogRouter.get('/products/:ref', asyncHandler(controller.getProduct));
catalogRouter.post(
  '/products',
  authenticate,
  requirePermission('catalog:create'),
  asyncHandler(controller.createProduct)
);
catalogRouter.patch(
  '/products/:ref',
  authenticate,
  requirePermission('catalog:update'),
  asyncHandler(controller.updateProduct)
);
catalogRouter.delete(
  '/products/:ref',
  authenticate,
  requirePermission('catalog:delete'),
  asyncHandler(controller.deleteProduct)
);
catalogRouter.post(
  '/products/:ref/publish',
  authenticate,
  requirePermission('catalog:publish'),
  asyncHandler(controller.publishProduct)
);
catalogRouter.post(
  '/products/:ref/unpublish',
  authenticate,
  requirePermission('catalog:publish'),
  asyncHandler(controller.unpublishProduct)
);
catalogRouter.get('/categories', cache60s, asyncHandler(controller.listCategories));
catalogRouter.post(
  '/categories',
  authenticate,
  requireRole('ADMIN'),
  asyncHandler(controller.createCategory)
);
