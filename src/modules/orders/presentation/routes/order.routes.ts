import { Router } from 'express';
import { asyncHandler } from '../../../../shared/presentation/http/asyncHandler';
import { authenticate } from '../../../auth/presentation/middlewares/authenticate';
import { requirePermission, requireRole } from '../../../auth/presentation/middlewares/authorize';
import * as controller from '../controllers/order.controller';

/**
 * @swagger
 * /orders:
 *   get:
 *     tags: [Orders]
 *     summary: List orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, example: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, example: 10 }
 *       - in: query
 *         name: estado
 *         schema: { type: string, example: Nuevo }
 *     responses:
 *       200:
 *         description: Paginated orders
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedOrders'
 */
export const orderRouter = Router();

orderRouter.use(authenticate);

/**
 * @swagger
 * /orders/me:
 *   get:
 *     tags: [Orders]
 *     summary: Get orders for current client
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Paginated orders for current user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedOrders'
 */
orderRouter.get('/me', requireRole('CLIENTE'), asyncHandler(controller.getOrdersMe));

orderRouter.get('/', requirePermission('orders:read'), asyncHandler(controller.getOrders));

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order by id
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Order detail
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 */
orderRouter.get('/:id', requirePermission('orders:read'), asyncHandler(controller.getOrderById));

/**
 * @swagger
 * /orders:
 *   post:
 *     tags: [Orders]
 *     summary: Create order
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             clienteId: cliente-123
 *             asesorId: user-456
 *             prioridad: Estándar
 *             observaciones: Entregar en la mañana
 *             itemsList:
 *               - nombre: Camiseta básica
 *                 precio: 25000
 *                 cantidad: 2
 *     responses:
 *       201:
 *         description: Order created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Pedido creado }
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 */
orderRouter.post('/', requirePermission('orders:create'), asyncHandler(controller.createOrder));

/**
 * @swagger
 * /orders/{id}/status:
 *   patch:
 *     tags: [Orders]
 *     summary: Update order status
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             estado: En producción
 *     responses:
 *       200:
 *         description: Order status updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Estado actualizado }
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 */
orderRouter.patch(
  '/:id/status',
  requirePermission('orders:update'),
  asyncHandler(controller.updateOrderStatus)
);

/**
 * @swagger
 * /orders/{id}/domiciliario:
 *   post:
 *     tags: [Orders]
 *     summary: Assign delivery person to order
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             domiciliarioId: user-789
 *     responses:
 *       200:
 *         description: Delivery person assigned
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Domiciliario asignado }
 *                 data:
 *                   $ref: '#/components/schemas/Order'
 */
orderRouter.post(
  '/:id/domiciliario',
  requireRole('ADMIN'),
  asyncHandler(controller.assignDomiciliario)
);
