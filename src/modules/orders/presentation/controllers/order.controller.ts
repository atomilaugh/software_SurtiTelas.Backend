import { Request, Response } from 'express';
import { BadRequestError, ForbiddenError } from '../../../../shared/domain/errors';
import { created, ok } from '../../../../shared/presentation/http/HttpResponse';
import { buildPaginationMeta } from '../../../../shared/presentation/http/PaginatedResponse';
import { parseDto } from '../../../../shared/presentation/http/validate';
import { orderUseCases } from '../../infrastructure/container/orderContainer';
import { AssignDomiciliarioSchema, CreateOrderSchema, OrderFiltersSchema, UpdateOrderStatusSchema } from '../validators/order.validators';

export const getOrders = async (req: Request, res: Response) => {
  const filters = parseDto(OrderFiltersSchema, req.query);
  if (req.user?.role === 'ASESOR') {
    filters.asesorId = req.user.id;
  } else if (req.user?.role === 'CLIENTE') {
    filters.clienteId = req.user.id;
  }
  const result = await orderUseCases.getOrders.execute(filters);
  const meta = buildPaginationMeta(
    result.meta.total,
    result.meta.page,
    result.meta.limit,
    req.originalUrl,
    { estado: filters.estado, clienteId: filters.clienteId, asesorId: filters.asesorId, desde: filters.desde, hasta: filters.hasta, sort: filters.sort, order: filters.order }
  );
  return ok(res, { data: result.data, meta });
};

export const getOrdersMe = async (req: Request, res: Response) => {
  const filters = { clienteId: req.user!.id };
  const result = await orderUseCases.getOrders.execute(filters);
  const meta = buildPaginationMeta(
    result.meta.total,
    result.meta.page,
    result.meta.limit,
    req.originalUrl
  );
  return ok(res, { data: result.data, meta });
};

export const getOrderById = async (req: Request, res: Response) => {
  const order = await orderUseCases.getOrderById.execute(req.params.id);
  if (req.user?.role !== 'ADMIN' && order.asesor !== req.user?.nombre && order.cliente !== req.user?.nombre) {
    throw new ForbiddenError('No tienes acceso a este pedido');
  }
  return ok(res, order);
};

export const createOrder = async (req: Request, res: Response) => {
  const input = parseDto(CreateOrderSchema, req.body);
  const asesorId = req.user!.role === 'ASESOR' ? req.user!.id : input.asesorId;
  if (!asesorId) {
    throw new BadRequestError('Se requiere asesorId para crear el pedido');
  }
  const order = await orderUseCases.createOrder.execute({ ...input, asesorId });
  return created(res, order, 'Pedido creado');
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  const { estado } = parseDto(UpdateOrderStatusSchema, req.body);
  const existing = await orderUseCases.getOrderById.execute(req.params.id);
  if (req.user?.role !== 'ADMIN' && existing.asesor !== req.user?.nombre) {
    throw new ForbiddenError('No tienes acceso a este pedido');
  }
  const order = await orderUseCases.updateOrderStatus.execute(req.params.id, estado);
  return ok(res, order, 'Estado de pedido actualizado');
};

export const assignDomiciliario = async (req: Request, res: Response) => {
  const { domiciliarioId } = parseDto(AssignDomiciliarioSchema, req.body);
  const order = await orderUseCases.assignDomiciliario.execute(req.params.id, domiciliarioId);
  return ok(res, order, 'Domiciliario asignado');
};
