import { Prisma, PrismaClient } from '@prisma/client';
import { InventoryMovement } from '../../domain/entities/InventoryMovement';
import type {
  CreateMovementInput,
  InventoryMovementRepository,
  MovementFilters,
} from '../../domain/repositories/InventoryMovementRepository';
import { toInventoryMovementData } from '../mappers/MovementMapper';

export class PrismaInventoryMovementRepository implements InventoryMovementRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async list(filters: MovementFilters = {}): Promise<{ data: InventoryMovement[]; meta: { total: number; page: number; limit: number } }> {
    const where: Prisma.InventoryMovementWhereInput = {};
    if (filters.tipo) where.tipo = filters.tipo;
    if (filters.productId) where.productId = filters.productId;
    if (filters.rawMaterialId) where.rawMaterialId = filters.rawMaterialId;
    if (filters.usuarioId) where.usuarioId = filters.usuarioId;
    if (filters.desde || filters.hasta) {
      where.fecha = {};
      if (filters.desde) where.fecha.gte = new Date(filters.desde);
      if (filters.hasta) where.fecha.lte = new Date(filters.hasta);
    }

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 50;
    const sort = filters.sort ?? 'fecha';
    const order = filters.order ?? 'desc';

    const orderBy: Record<string, 'asc' | 'desc'> = { [sort]: order };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.inventoryMovement.findMany({
        where,
        orderBy: orderBy as Prisma.InventoryMovementOrderByWithRelationInput,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.inventoryMovement.count({ where }),
    ]);

    return {
      data: rows.map((r) => new InventoryMovement(toInventoryMovementData(r))),
      meta: { total, page, limit },
    };
  }

  async create(input: CreateMovementInput): Promise<InventoryMovement> {
    const row = await this.prisma.inventoryMovement.create({
      data: {
        tipo: input.tipo,
        productId: input.productId,
        rawMaterialId: input.rawMaterialId,
        cantidad: input.cantidad,
        ajuste: input.ajuste,
        motivo: input.motivo,
        usuarioId: input.usuarioId,
      },
    });
    return new InventoryMovement(toInventoryMovementData(row));
  }
}
