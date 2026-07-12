import type { DomainEvent } from './EventBus';

export type { DomainEvent, EventBus } from './EventBus';

export class OrderCreatedEvent implements DomainEvent {
  readonly type = 'order.created';
  readonly occurredAt = new Date();

  constructor(
    public readonly payload: {
      orderId: string;
      orderNumero: string;
      clienteId: string;
      clienteNombre: string;
      asesorId: string;
      asesorNombre: string;
      total: number;
      itemsCount: number;
    }
  ) {}
}

export class OrderStatusUpdatedEvent implements DomainEvent {
  readonly type = 'order.status.updated';
  readonly occurredAt = new Date();

  constructor(
    public readonly payload: {
      orderId: string;
      orderNumero: string;
      previousStatus: string;
      newStatus: string;
      clienteId: string;
      clienteNombre: string;
      asesorId: string;
      asesorNombre: string;
    }
  ) {}
}

export class StockReservedEvent implements DomainEvent {
  readonly type = 'stock.reserved';
  readonly occurredAt = new Date();

  constructor(
    public readonly payload: {
      orderId: string;
      items: { productId: string; productRef: string; cantidad: number }[];
    }
  ) {}
}

export class OrderDeliveredEvent implements DomainEvent {
  readonly type = 'order.delivered';
  readonly occurredAt = new Date();

  constructor(
    public readonly payload: {
      orderId: string;
      clienteId: string;
      clienteNombre: string;
      total: number;
    }
  ) {}
}

export class OrderCanceledEvent implements DomainEvent {
  readonly type = 'order.canceled';
  readonly occurredAt = new Date();

  constructor(
    public readonly payload: {
      orderId: string;
      clienteId: string;
      clienteNombre: string;
      total: number;
      items: { productId: string; productRef: string; cantidad: number }[];
    }
  ) {}
}

export class StockBelowMinimumEvent implements DomainEvent {
  readonly type = 'stock.below_minimum';
  readonly occurredAt = new Date();

  constructor(
    public readonly payload: {
      rawMaterialId: string;
      rawMaterialNombre: string;
      stockActual: number;
      stockMinimo: number;
    }
  ) {}
}

export class ProductionCompletedEvent implements DomainEvent {
  readonly type = 'production.completed';
  readonly occurredAt = new Date();

  constructor(
    public readonly payload: {
      productionOrderId: string;
      referencia: string;
      cantidad: number;
      tallerId?: string;
    }
  ) {}
}
