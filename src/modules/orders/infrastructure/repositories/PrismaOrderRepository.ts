import { Prisma, PrismaClient } from '@prisma/client';
import { BadRequestError, NotFoundError } from '../../../../shared/domain/errors';
import { Order, type OrderStatus } from '../../domain/entities/Order';
import type { OrderFilters, OrderRepository, CreateOrderInput } from '../../domain/repositories/OrderRepository';
import { orderPriorityToDb, orderStatusToDb, toOrderData } from '../mappers/OrderMapper';

const include = {
  cliente: true,
  asesor: true,
  items: true,
} satisfies Prisma.OrderInclude;

export class PrismaOrderRepository implements OrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async list(filters: OrderFilters = {}): Promise<{ data: Order[]; meta: { total: number; page?: number; limit: number; nextCursor?: string } }> {
    const where: Prisma.OrderWhereInput = { deletedAt: null };
    if (filters.estado) where.estado = orderStatusToDb(filters.estado);
    if (filters.clienteId) where.clienteId = filters.clienteId;
    if (filters.asesorId) where.asesorId = filters.asesorId;
    if (filters.desde || filters.hasta) {
      where.fecha = {};
      if (filters.desde) where.fecha.gte = new Date(filters.desde);
      if (filters.hasta) where.fecha.lte = new Date(filters.hasta);
    }

    const limit = filters.limit ?? 50;
    const sort = filters.sort ?? 'fecha';
    const order = filters.order ?? 'desc';
    const orderBy: Prisma.OrderOrderByWithRelationInput[] = [{ [sort]: order }, { id: order }];

    const cursorId = filters.cursor ? Buffer.from(filters.cursor, 'base64').toString('utf-8') : undefined;

    if (cursorId) {
      const cursorWhere: Prisma.OrderWhereInput = {
        ...where,
        OR: [
          { id: order === 'asc' ? { gt: cursorId } : { lt: cursorId } },
        ],
      };

      const rows = await this.prisma.order.findMany({
        where: cursorWhere,
        include,
        orderBy,
        take: limit + 1,
      });

      const hasMore = rows.length > limit;
      const data = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore && data.length ? Buffer.from(data[data.length - 1].id).toString('base64') : undefined;

      return {
        data: data.map((r) => new Order(toOrderData(r))),
        meta: { total: 0, page: 1, limit, nextCursor },
      };
    }

    const page = filters.page ?? 1;
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        include,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: rows.map((r) => new Order(toOrderData(r))),
      meta: { total, page, limit },
    };
  }

  async getById(id: string): Promise<Order | null> {
    const row = await this.prisma.order.findFirst({ where: { id, deletedAt: null }, include });
    return row ? new Order(toOrderData(row)) : null;
  }

  async create(input: CreateOrderInput): Promise<Order> {
    const customer = await this.prisma.customer.findFirst({
      where: { id: input.clienteId, deletedAt: null },
    });
    if (!customer) throw new BadRequestError('Cliente no encontrado');

    const asesor = await this.prisma.user.findFirst({ where: { id: input.asesorId, deletedAt: null } });
    if (!asesor) throw new BadRequestError('Asesor no encontrado');

    const itemsCount = input.itemsList.reduce((sum, i) => sum + i.cantidad, 0);
    const total = input.itemsList.reduce((sum, i) => sum + i.precio * i.cantidad, 0);
    const count = await this.prisma.order.count();
    const numero = `PED-${(count + 1).toString().padStart(6, '0')}`;

    const row = await this.prisma.order.create({
      data: {
        numero,
        clienteId: input.clienteId,
        clienteNombre: customer.nombre,
        asesorId: input.asesorId,
        asesorNombre: asesor.nombre,
        fecha: input.fecha ? new Date(input.fecha) : new Date(),
        total,
        itemsCount,
        estado: orderStatusToDb('Nuevo'),
        prioridad: input.prioridad ? orderPriorityToDb(input.prioridad) : 'ESTANDAR',
        observaciones: input.observaciones,
        items: {
          create: input.itemsList.map((i) => ({
            productId: i.productId,
            nombre: i.nombre,
            precio: i.precio,
            cantidad: i.cantidad,
          })),
        },
      },
      include,
    });
    return new Order(toOrderData(row));
  }

  async updateStatus(id: string, estado: OrderStatus): Promise<Order> {
    const existing = await this.prisma.order.findFirst({ where: { id, deletedAt: null }, include });
    if (!existing) throw new NotFoundError('Pedido no encontrado');

    const order = new Order(toOrderData(existing));
    if (!order.canTransitionTo(estado)) {
      throw new BadRequestError(`Transición no permitida de "${order.estado}" a "${estado}"`);
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: { estado: orderStatusToDb(estado) },
      include,
    });
    return new Order(toOrderData(updated));
  }

  async assignDomiciliario(id: string, domiciliarioId: string): Promise<Order> {
    const existing = await this.prisma.order.findFirst({ where: { id, deletedAt: null }, include });
    if (!existing) throw new NotFoundError('Pedido no encontrado');

    const domiciliario = await this.prisma.user.findFirst({
      where: { id: domiciliarioId, role: 'DOMICILIARIO', deletedAt: null },
    });
    if (!domiciliario) throw new BadRequestError('Domiciliario no válido');

    const updated = await this.prisma.order.update({
      where: { id },
      data: { asesorId: domiciliarioId, asesorNombre: domiciliario.nombre },
      include,
    });
    return new Order(toOrderData(updated));
  }
}
