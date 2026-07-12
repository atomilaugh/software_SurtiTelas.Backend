import { Prisma, PrismaClient } from '@prisma/client';
import { NotFoundError } from '../../../../shared/domain/errors';
import { RawMaterial } from '../../domain/entities/RawMaterial';
import type {
  CreateRawMaterialInput,
  RawMaterialFilters,
  RawMaterialRepository,
  UpdateRawMaterialInput,
} from '../../domain/repositories/RawMaterialRepository';
import { toRawMaterialData } from '../mappers/RawMaterialMapper';

export class PrismaRawMaterialRepository implements RawMaterialRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async list(filters: RawMaterialFilters = {}): Promise<{ data: RawMaterial[]; meta: { total: number; page: number; limit: number } }> {
    const where: Prisma.RawMaterialWhereInput = { deletedAt: null };
    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: 'insensitive' } },
        { categoria: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.proveedorId) where.proveedorId = filters.proveedorId;

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 50;
    const sort = filters.sort ?? 'nombre';
    const order = filters.order ?? 'asc';

    const orderBy: Record<string, 'asc' | 'desc'> = { [sort]: order };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.rawMaterial.findMany({
        where,
        orderBy: orderBy as Prisma.RawMaterialOrderByWithRelationInput,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.rawMaterial.count({ where }),
    ]);

    let results = rows.map((r) => new RawMaterial(toRawMaterialData(r)));
    if (filters.necesitaReposicion) {
      results = results.filter((r) => r.necesitaReposicion());
    }

    return {
      data: results,
      meta: { total, page, limit },
    };
  }

  async getById(id: string): Promise<RawMaterial | null> {
    const row = await this.prisma.rawMaterial.findFirst({ where: { id, deletedAt: null } });
    return row ? new RawMaterial(toRawMaterialData(row)) : null;
  }

  async create(input: CreateRawMaterialInput): Promise<RawMaterial> {
    const row = await this.prisma.rawMaterial.create({
      data: {
        nombre: input.nombre,
        categoria: input.categoria,
        unidadMedida: input.unidadMedida,
        stockActual: input.stockActual ?? 0,
        stockMinimo: input.stockMinimo ?? 0,
        proveedorId: input.proveedorId,
        precioUnitario: input.precioUnitario,
      },
    });
    return new RawMaterial(toRawMaterialData(row));
  }

  async update(id: string, changes: UpdateRawMaterialInput): Promise<RawMaterial> {
    const existing = await this.getById(id);
    if (!existing) throw new NotFoundError('Insumo no encontrado');

    const row = await this.prisma.rawMaterial.update({
      where: { id },
      data: {
        nombre: changes.nombre,
        categoria: changes.categoria,
        unidadMedida: changes.unidadMedida,
        stockActual: changes.stockActual,
        stockMinimo: changes.stockMinimo,
        proveedorId: changes.proveedorId,
        precioUnitario: changes.precioUnitario,
      },
    });
    return new RawMaterial(toRawMaterialData(row));
  }

  async delete(id: string): Promise<void> {
    const existing = await this.getById(id);
    if (!existing) throw new NotFoundError('Insumo no encontrado');
    await this.prisma.rawMaterial.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
