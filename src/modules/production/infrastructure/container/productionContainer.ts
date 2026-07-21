import { prisma } from '../../../../config/database';
import { eventBus } from '../../../../shared/infrastructure/eventBus';
import { PrismaWorkshopRepository } from '../repositories/PrismaWorkshopRepository';
import { PrismaProductionOrderRepository } from '../repositories/PrismaProductionOrderRepository';
import {
  AssignToWorkshop,
  CompleteProduction,
  CreateProductionOrder,
  GetProductionAlerts,
  GetProductionOrders,
  GetWorkshops,
  RegisterWorkshop,
  UpdateProgress,
  UpdateWorkshop,
} from '../../application/use-cases/ProductionUseCases';

const workshopRepository = new PrismaWorkshopRepository(prisma);
const productionOrderRepository = new PrismaProductionOrderRepository(prisma);

export const productionUseCases = {
  registerWorkshop: new RegisterWorkshop(workshopRepository),
  updateWorkshop: new UpdateWorkshop(workshopRepository),
  getWorkshops: new GetWorkshops(workshopRepository),
  createProductionOrder: new CreateProductionOrder(productionOrderRepository),
  assignToWorkshop: new AssignToWorkshop(productionOrderRepository),
  updateProgress: new UpdateProgress(productionOrderRepository),
  completeProduction: new CompleteProduction(productionOrderRepository, eventBus),
  getProductionOrders: new GetProductionOrders(productionOrderRepository),
  getProductionAlerts: new GetProductionAlerts(productionOrderRepository),
};
