import { Request, Response } from 'express';
import { ok, created } from '../../../../shared/presentation/http/HttpResponse';
import { buildPaginationMeta } from '../../../../shared/presentation/http/PaginatedResponse';
import { parseDto } from '../../../../shared/presentation/http/validate';
import { productionUseCases } from '../../infrastructure/container/productionContainer';
import {
  AssignToWorkshopSchema,
  CompleteProductionSchema,
  CreateProductionOrderSchema,
  CreateWorkshopSchema,
  ProductionOrderFiltersSchema,
  UpdateProgressSchema,
  UpdateWorkshopSchema,
  WorkshopFiltersSchema,
} from '../validators/production.validators';

export const listWorkshops = async (req: Request, res: Response) => {
  const filters = parseDto(WorkshopFiltersSchema, req.query);
  const result = await productionUseCases.getWorkshops.execute(filters);
  const meta = buildPaginationMeta(
    result.meta.total,
    result.meta.page || 1,
    result.meta.limit,
    req.originalUrl,
    { search: filters.search, estado: filters.estado, sort: filters.sort, order: filters.order, cursor: filters.cursor },
    result.meta.nextCursor
  );
  return ok(res, { data: result.data, meta });
};

export const createWorkshop = async (req: Request, res: Response) => {
  const input = parseDto(CreateWorkshopSchema, req.body);
  const workshop = await productionUseCases.registerWorkshop.execute(input);
  return created(res, workshop, 'Taller creado');
};

export const updateWorkshop = async (req: Request, res: Response) => {
  const changes = parseDto(UpdateWorkshopSchema, req.body);
  const workshop = await productionUseCases.updateWorkshop.execute(req.params.id, changes);
  return ok(res, workshop, 'Taller actualizado');
};

export const listProductionOrders = async (req: Request, res: Response) => {
  const filters = parseDto(ProductionOrderFiltersSchema, req.query);
  const result = await productionUseCases.getProductionOrders.execute(filters);
  const meta = buildPaginationMeta(
    result.meta.total,
    result.meta.page || 1,
    result.meta.limit,
    req.originalUrl,
    { estado: filters.estado, tallerId: filters.tallerId, operarioId: filters.operarioId, pedidoId: filters.pedidoId, sort: filters.sort, order: filters.order, cursor: filters.cursor },
    result.meta.nextCursor
  );
  return ok(res, { data: result.data, meta });
};

export const createProductionOrder = async (req: Request, res: Response) => {
  const input = parseDto(CreateProductionOrderSchema, req.body);
  const order = await productionUseCases.createProductionOrder.execute({
    ...input,
    fechaEstimada: new Date(input.fechaEstimada),
  });
  return created(res, order, 'Orden de producción creada');
};

export const assignToWorkshop = async (req: Request, res: Response) => {
  const { tallerId } = parseDto(AssignToWorkshopSchema, req.body);
  const order = await productionUseCases.assignToWorkshop.execute(req.params.id, tallerId);
  return ok(res, order, 'Taller asignado');
};

export const updateProgress = async (req: Request, res: Response) => {
  const { avance } = parseDto(UpdateProgressSchema, req.body);
  const order = await productionUseCases.updateProgress.execute(req.params.id, avance);
  return ok(res, order, 'Avance actualizado');
};

export const completeProduction = async (req: Request, res: Response) => {
  parseDto(CompleteProductionSchema, req.body);
  const order = await productionUseCases.completeProduction.execute(req.params.id, req.requestId);
  return ok(res, order, 'Producción completada');
};

export const getProductionAlerts = async (_req: Request, res: Response) => {
  const alerts = await productionUseCases.getProductionAlerts.execute();
  return ok(res, alerts);
};
