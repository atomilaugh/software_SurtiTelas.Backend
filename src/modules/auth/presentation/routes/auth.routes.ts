import rateLimit from 'express-rate-limit';
import { Router } from 'express';
import { asyncHandler } from '../../../../shared/presentation/http/asyncHandler';
import { authenticate } from '../middlewares/authenticate';
import { requireRole } from '../middlewares/authorize';
import * as controller from '../controllers/auth.controller';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'too_many_requests', message: 'Demasiados intentos de autenticación' },
});

export const authRouter = Router();

authRouter.post('/login', authLimiter, asyncHandler(controller.login));
authRouter.post('/register', authenticate, requireRole('ADMIN'), asyncHandler(controller.register));
authRouter.post('/refresh', authLimiter, asyncHandler(controller.refresh));
authRouter.post('/logout', authenticate, asyncHandler(controller.logout));
authRouter.get('/me', authenticate, asyncHandler(controller.me));

authRouter.get('/users', authenticate, requireRole('ADMIN'), asyncHandler(controller.listUsers));
authRouter.get('/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.listPermissions));
authRouter.post('/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.createPermission));
authRouter.get('/roles/:role/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.listRolePermissions));
authRouter.post('/roles/:role/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.assignPermissionToRole));
authRouter.delete('/roles/:role/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.removePermissionFromRole));
