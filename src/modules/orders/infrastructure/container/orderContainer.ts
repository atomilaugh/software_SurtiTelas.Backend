import { prisma } from '../../../../config/database';
import { eventBus } from '../../../../shared/infrastructure/eventBus';
import { PrismaOrderRepository } from '../repositories/PrismaOrderRepository';
import { PrismaCustomerRepository } from '../../../customers/infrastructure/repositories/PrismaCustomerRepository';
import { PrismaProductRepository } from '../../../catalog/infrastructure/repositories/PrismaProductRepository';
import { PrismaInventoryMovementRepository } from '../../../stock/infrastructure/repositories/PrismaInventoryMovementRepository';
import {
  AssignDomiciliario,
  CreateOrder,
  GetOrderById,
  GetOrders,
  UpdateOrderStatus,
} from '../../application/use-cases/OrderUseCases';

const orderRepository = new PrismaOrderRepository(prisma);
const customerRepository = new PrismaCustomerRepository(prisma);
const productRepository = new PrismaProductRepository(prisma);
const movementRepository = new PrismaInventoryMovementRepository(prisma);

export const orderUseCases = {
  createOrder: new CreateOrder(orderRepository, customerRepository, productRepository, eventBus, prisma, movementRepository),
  getOrders: new GetOrders(orderRepository),
  getOrderById: new GetOrderById(orderRepository),
  updateOrderStatus: new UpdateOrderStatus(orderRepository, eventBus),
  assignDomiciliario: new AssignDomiciliario(orderRepository),
};

export { eventBus };
