import { NotFoundError } from '../../../../shared/domain/errors';
import type { CustomerRepository } from '../../../customers/domain/repositories/CustomerRepository';
import type { ProductRepository } from '../../../catalog/domain/repositories/ProductRepository';
import type { OrderFilters, OrderRepository, CreateOrderInput } from '../../domain/repositories/OrderRepository';
import type { OrderStatus } from '../../domain/entities/Order';
import type { EventBus } from '../../../../shared/application/events';
import {
  OrderCreatedEvent,
  OrderStatusUpdatedEvent,
  StockReservedEvent,
  OrderDeliveredEvent,
  OrderCanceledEvent,
} from '../../../../shared/application/events';

export class CreateOrder {
  constructor(
    private readonly repo: OrderRepository,
    private readonly customerRepo: CustomerRepository,
    private readonly productRepo: ProductRepository,
    private readonly eventBus?: EventBus,
  ) {}

  async execute(input: CreateOrderInput) {
    const customer = await this.customerRepo.getById(input.clienteId);
    if (!customer) throw new NotFoundError('Cliente no encontrado');

    const total = input.itemsList.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
    if (!customer.tieneCupoDisponible(total)) {
      throw new Error('El cliente no tiene cupo disponible para este pedido');
    }

    const order = await this.repo.create(input);

    await this.customerRepo.updateCupo(customer.id!, customer.cupoUsado + total);

    const stockItems: { productId: string; productRef: string; cantidad: number }[] = [];
    for (const item of input.itemsList) {
      if (item.productId) {
        const product = await this.productRepo.getById(item.productId);
        if (product) {
          const newStock = Math.max(0, product.cantidadStock - item.cantidad);
          await this.productRepo.update(product.ref!, { cantidadStock: newStock });
          stockItems.push({ productId: item.productId, productRef: product.ref!, cantidad: item.cantidad });
        }
      }
    }

    if (this.eventBus) {
      this.eventBus.publish(
        new StockReservedEvent({
          orderId: order.id,
          items: stockItems,
        })
      );
      this.eventBus.publish(
        new OrderCreatedEvent({
          orderId: order.id,
          orderNumero: order.numero || order.id,
          clienteId: input.clienteId,
          clienteNombre: order.cliente,
          asesorId: input.asesorId,
          asesorNombre: order.asesor,
          total,
          itemsCount: order.items,
        })
      );
    }

    return order;
  }
}

export class GetOrders {
  constructor(private readonly repo: OrderRepository) {}
  execute(filters?: OrderFilters) {
    return this.repo.list(filters);
  }
}

export class GetOrderById {
  constructor(private readonly repo: OrderRepository) {}
  async execute(id: string) {
    const order = await this.repo.getById(id);
    if (!order) throw new NotFoundError('Pedido no encontrado');
    return order;
  }
}

export class UpdateOrderStatus {
  constructor(
    private readonly repo: OrderRepository,
    private readonly eventBus?: EventBus,
  ) {}

  async execute(id: string, estado: OrderStatus) {
    const existing = await this.repo.getById(id);
    if (!existing) throw new NotFoundError('Pedido no encontrado');

    const previousStatus = existing.estado;
    const updated = await this.repo.updateStatus(id, estado);

    if (this.eventBus) {
      this.eventBus.publish(
        new OrderStatusUpdatedEvent({
          orderId: updated.id,
          orderNumero: updated.numero || updated.id,
          previousStatus,
          newStatus: updated.estado,
          clienteId: updated.cliente,
          clienteNombre: updated.cliente,
          asesorId: updated.asesor,
          asesorNombre: updated.asesor,
        })
      );

      if (estado === 'Entregado') {
        this.eventBus.publish(
          new OrderDeliveredEvent({
            orderId: updated.id,
            clienteId: updated.cliente,
            clienteNombre: updated.cliente,
            total: updated.total,
          })
        );
      }

      if (estado === 'Cancelado') {
        const items = updated.itemsList.map((i) => ({
          productId: i.productId ?? '',
          productRef: i.productId ?? '',
          cantidad: i.cantidad,
        }));
        this.eventBus.publish(
          new OrderCanceledEvent({
            orderId: updated.id,
            clienteId: updated.cliente,
            clienteNombre: updated.cliente,
            total: updated.total,
            items,
          })
        );
      }
    }

    return updated;
  }
}

export class AssignDomiciliario {
  constructor(private readonly repo: OrderRepository) {}
  async execute(id: string, domiciliarioId: string) {
    const order = await this.repo.assignDomiciliario(id, domiciliarioId);
    if (!order) throw new NotFoundError('Pedido no encontrado');
    return order;
  }
}
