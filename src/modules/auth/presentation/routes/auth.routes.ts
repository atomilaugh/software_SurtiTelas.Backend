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

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             email: admin@surtitelas.com
 *             password: SurtiTelas2025*
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Sesión iniciada }
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken: { type: string, example: eyJhbGciOi... }
 *                     refreshToken: { type: string, example: eyJhbGciOi... }
 *                     user:
 *                       type: object
 *                       properties:
 *                         id: { type: string, example: user-123 }
 *                         email: { type: string, example: admin@surtitelas.com }
 *                         nombre: { type: string, example: Administrador }
 *                         role: { type: string, example: ADMIN }
 *                         permissions:
 *                           type: array
 *                           items: { type: string }
 *                           example: ['catalog:read', 'orders:create']
 */
authRouter.post('/login', authLimiter, asyncHandler(controller.login));

/**
 * @swagger
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register new user
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             email: nuevo@surtitelas.com
 *             password: Password123!
 *             nombre: Nuevo Usuario
 *             role: VENDEDOR
 *     responses:
 *       201:
 *         description: User created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Usuario creado }
 *                 data:
 *                   type: object
 *                   properties:
 *                     id: { type: string, example: user-456 }
 *                     email: { type: string, example: nuevo@surtitelas.com }
 */
authRouter.post('/register', authenticate, requireRole('ADMIN'), asyncHandler(controller.register));

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             refreshToken: eyJhbGciOi...
 *     responses:
 *       200:
 *         description: Token refreshed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken: { type: string, example: eyJhbGciOi... }
 */
authRouter.post('/refresh', authLimiter, asyncHandler(controller.refresh));

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Sesión cerrada }
 */
authRouter.post('/logout', authenticate, asyncHandler(controller.logout));

/**
 * @swagger
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user info
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     id: { type: string, example: user-123 }
 *                     email: { type: string, example: admin@surtitelas.com }
 *                     nombre: { type: string, example: Administrador }
 *                     role: { type: string, example: ADMIN }
 *                     permissions:
 *                       type: array
 *                       items: { type: string }
 *                       example: ['catalog:read', 'orders:create']
 */
authRouter.get('/me', authenticate, asyncHandler(controller.me));

/**
 * @swagger
 * /auth/users:
 *   get:
 *     tags: [Auth]
 *     summary: List users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id: { type: string, example: user-123 }
 *                       email: { type: string, example: admin@surtitelas.com }
 *                       nombre: { type: string, example: Administrador }
 *                       role: { type: string, example: ADMIN }
 */
authRouter.get('/users', authenticate, requireRole('ADMIN'), asyncHandler(controller.listUsers));

/**
 * @swagger
 * /auth/permissions:
 *   get:
 *     tags: [Auth]
 *     summary: List permissions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Permissions list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id: { type: string, example: perm-123 }
 *                       nombre: { type: string, example: catalog:read }
 *                       descripcion: { type: string, example: Ver catálogo }
 */
authRouter.get('/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.listPermissions));

/**
 * @swagger
 * /auth/permissions:
 *   post:
 *     tags: [Auth]
 *     summary: Create permission
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nombre: catalog:read
 *             descripcion: Ver catálogo
 *     responses:
 *       201:
 *         description: Permission created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Permiso creado }
 *                 data:
 *                   type: object
 *                   properties:
 *                     id: { type: string, example: perm-123 }
 *                     nombre: { type: string, example: catalog:read }
 */
authRouter.post('/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.createPermission));

/**
 * @swagger
 * /auth/roles/{role}/permissions:
 *   get:
 *     tags: [Auth]
 *     summary: List permissions for role
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Role permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id: { type: string, example: perm-123 }
 *                       nombre: { type: string, example: catalog:read }
 */
authRouter.get('/roles/:role/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.listRolePermissions));

/**
 * @swagger
 * /auth/roles/{role}/permissions:
 *   post:
 *     tags: [Auth]
 *     summary: Assign permission to role
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             permissionId: perm-123
 *     responses:
 *       200:
 *         description: Permission assigned
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Permiso asignado }
 */
authRouter.post('/roles/:role/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.assignPermissionToRole));

/**
 * @swagger
 * /auth/roles/{role}/permissions:
 *   delete:
 *     tags: [Auth]
 *     summary: Remove permission from role
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: permissionId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Permission removed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Permiso removido }
 */
authRouter.delete('/roles/:role/permissions', authenticate, requireRole('ADMIN'), asyncHandler(controller.removePermissionFromRole));
