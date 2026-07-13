import { Prisma, PrismaClient } from '@prisma/client';
import { BadRequestError, NotFoundError } from '../../../../shared/domain/errors';
import { ProductionOrder, type ProductionStatus } from '../../domain/entities/ProductionOrder';
import type {
  CreateProductionOrderInput,
  ProductionOrderFilters,
  ProductionOrderRepository,
  UpdateProductionOrderInput,
} from '../../domain/repositories/ProductionOrderRepository';
import { productionStatusToDb, toProductionOrderData } from '../mappers/ProductionOrderMapper';

const include = {
  taller: true,
  operario: true,
} satisfies Prisma.ProductionOrderInclude;

export class PrismaProductionOrderRepository implements ProductionOrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async list(filters: ProductionOrderFilters = {}): Promise<{ data: ProductionOrder[]; meta: { total: number; page: number; limit: number } }> {
    const where: Prisma.ProductionOrderWhereInput = { deletedAt: null };
    if (filters.estado) where.estado = productionStatusToDb(filters.estado);
    if (filters.tallerId) where.tallerId = filters.tallerId;
    if (filters.operarioId) where.operarioId = filters.operarioId;
    if (filters.pedidoId) where.pedidoId = filters.pedidoId;

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 50;
    const sort = filters.sort ?? 'fechaInicio';
    const order = filters.order ?? 'desc';

    const orderBy: Record<string, 'asc' | 'desc'> = { [sort]: order };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.productionOrder.findMany({
        where,
        include,
        orderBy: orderBy as Prisma.ProductionOrderOrderByWithRelationInput,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.productionOrder.count({ where }),
    ]);

    return {
      data: rows.map((r) => new ProductionOrder(toProductionOrderData(r))),
      meta: { total, page, limit },
    };
  }

  async getById(id: string): Promise<ProductionOrder | null> {
    const row = await this.prisma.productionOrder.findFirst({ where: { id, deletedAt: null }, include });
    return row ? new ProductionOrder(toProductionOrderData(row)) : null;
  }

  async create(input: CreateProductionOrderInput): Promise<ProductionOrder> {
    const row = await this.prisma.productionOrder.create({
      data: {
        pedidoId: input.pedidoId,
        operarioId: input.operarioId,
        tallerId: input.tallerId,
        referencia: input.referencia,
        cantidad: input.cantidad,
        fechaInicio: input.fechaInicio ?? new Date(),
        fechaEstimada: input.fechaEstimada,
        avance: input.avance ?? 0,
        estado: input.estado ? productionStatusToDb(input.estado) : 'PENDIENTE',
        tela: input.tela,
        colores: input.colores ?? [],
        curvaTallas: input.curvaTallas ?? undefined,
        notasTecnicas: input.notasTecnicas,
      },
      include,
    });
    return new ProductionOrder(toProductionOrderData(row));
  }

  async update(id: string, changes: UpdateProductionOrderInput): Promise<ProductionOrder> {
    const existing = await this.getById(id);
    if (!existing) throw new NotFoundError('Orden de producción no encontrada');

    const row = await this.prisma.productionOrder.update({
      where: { id },
      data: {
        operarioId: changes.operarioId,
        tallerId: changes.tallerId,
        avance: changes.avance,
        estado: changes.estado ? productionStatusToDb(changes.estado) : undefined,
        tela: changes.tela,
        colores: changes.colores,
        curvaTallas: changes.curvaTallas,
        notasTecnicas: changes.notasTecnicas,
      },
      include,
    });
    return new ProductionOrder(toProductionOrderData(row));
  }

  async assignToWorkshop(id: string, tallerId: string): Promise<ProductionOrder> {
    const existing = await this.getById(id);
    if (!existing) throw new NotFoundError('Orden de producción no encontrada');

    const taller = await this.prisma.workshop.findFirst({ where: { id: tallerId, deletedAt: null } });
    if (!taller) throw new BadRequestError('Taller no válido');

    const row = await this.prisma.productionOrder.update({
      where: { id },
      data: { tallerId },
      include,
    });
    return new ProductionOrder(toProductionOrderData(row));
  }

  async updateProgress(id: string, avance: number): Promise<ProductionOrder> {
    const existing = await this.getById(id);
    if (!existing) throw new NotFoundError('Orden de producción no encontrada');

    if (!existing.avanceValido(avance)) {
      throw new BadRequestError('El avance debe estar entre 0 y 100');
    }

    const nextEstado: ProductionStatus = avance === 100 ? 'TERMINADO' : avance > 0 ? 'EN_PROCESO' : existing.estado;

    const row = await this.prisma.productionOrder.update({
      where: { id },
      data: { avance, estado: productionStatusToDb(nextEstado) },
      include,
    });
    return new ProductionOrder(toProductionOrderData(row));
  }

  async complete(id: string): Promise<ProductionOrder> {
    const existing = await this.getById(id);
    if (!existing) throw new NotFoundError('Orden de producción no encontrada');

    if (!existing.puedeTerminar()) {
      throw new BadRequestError('La orden debe tener avance 100 para completarse');
    }

    const row = await this.prisma.productionOrder.update({
      where: { id },
      data: { estado: 'TERMINADO', avance: 100 },
      include,
    });
    return new ProductionOrder(toProductionOrderData(row));
  }

  async delete(id: string): Promise<void> {
    const existing = await this.getById(id);
    if (!existing) throw new NotFoundError('Orden de producción no encontrada');
    await this.prisma.productionOrder.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
