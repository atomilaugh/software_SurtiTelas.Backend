import { prisma } from '../../../../config/database';
import { InMemoryEventBus } from '../../../../shared/infrastructure/InMemoryEventBus';
import { PrismaOrderRepository } from '../repositories/PrismaOrderRepository';
import { PrismaCustomerRepository } from '../../../customers/infrastructure/repositories/PrismaCustomerRepository';
import { PrismaProductRepository } from '../../../catalog/infrastructure/repositories/PrismaProductRepository';
import {
  AssignDomiciliario,
  CreateOrder,
  GetOrderById,
  GetOrders,
  UpdateOrderStatus,
} from '../../application/use-cases/OrderUseCases';

const eventBus = new InMemoryEventBus();
const orderRepository = new PrismaOrderRepository(prisma);
const customerRepository = new PrismaCustomerRepository(prisma);
const productRepository = new PrismaProductRepository(prisma);

export const orderUseCases = {
  createOrder: new CreateOrder(orderRepository, customerRepository, productRepository, eventBus, prisma),
  getOrders: new GetOrders(orderRepository),
  getOrderById: new GetOrderById(orderRepository),
  updateOrderStatus: new UpdateOrderStatus(orderRepository, eventBus),
  assignDomiciliario: new AssignDomiciliario(orderRepository),
};

export { eventBus };
