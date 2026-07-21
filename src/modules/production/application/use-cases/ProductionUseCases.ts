import type {
  CreateWorkshopInput,
  UpdateWorkshopInput,
  WorkshopFilters,
  WorkshopRepository,
} from '../../domain/repositories/WorkshopRepository';
import type { CreateProductionOrderInput, ProductionOrderFilters, ProductionOrderRepository } from '../../domain/repositories/ProductionOrderRepository';
import type { EventBus } from '../../../../shared/application/events';
import { ProductionCompletedEvent } from '../../../../shared/application/events';

export class RegisterWorkshop {
  constructor(private readonly repo: WorkshopRepository) {}
  execute(input: CreateWorkshopInput) {
    return this.repo.create(input);
  }
}

export class UpdateWorkshop {
  constructor(private readonly repo: WorkshopRepository) {}
  execute(id: string, changes: UpdateWorkshopInput) {
    return this.repo.update(id, changes);
  }
}

export class GetWorkshops {
  constructor(private readonly repo: WorkshopRepository) {}
  execute(filters?: WorkshopFilters) {
    return this.repo.list(filters);
  }
}

export class CreateProductionOrder {
  constructor(private readonly repo: ProductionOrderRepository) {}
  execute(input: CreateProductionOrderInput) {
    return this.repo.create(input);
  }
}

export class AssignToWorkshop {
  constructor(private readonly repo: ProductionOrderRepository) {}
  execute(id: string, tallerId: string) {
    return this.repo.assignToWorkshop(id, tallerId);
  }
}

export class UpdateProgress {
  constructor(private readonly repo: ProductionOrderRepository) {}
  execute(id: string, avance: number) {
    return this.repo.updateProgress(id, avance);
  }
}

export class CompleteProduction {
  constructor(
    private readonly repo: ProductionOrderRepository,
    private readonly eventBus?: EventBus,
  ) {}

  async execute(id: string, requestId?: string) {
    const order = await this.repo.complete(id);
    if (this.eventBus) {
      this.eventBus.publish(
        new ProductionCompletedEvent({
          productionOrderId: order.id!,
          referencia: order.referencia,
          cantidad: order.cantidad,
          tallerId: order.tallerId,
        }, requestId)
      );
    }
    return order;
  }
}

export class GetProductionOrders {
  constructor(private readonly repo: ProductionOrderRepository) {}
  execute(filters?: ProductionOrderFilters) {
    return this.repo.list(filters);
  }
}

export class GetProductionAlerts {
  constructor(private readonly repo: ProductionOrderRepository) {}
  execute(filters?: ProductionOrderFilters) {
    return this.repo.list({ ...filters, estado: 'PENDIENTE' });
  }
}
