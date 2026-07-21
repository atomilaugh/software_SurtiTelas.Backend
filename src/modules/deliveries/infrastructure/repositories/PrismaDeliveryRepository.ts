/* eslint-disable @typescript-eslint/no-explicit-any */
import { Prisma, PrismaClient } from '@prisma/client';
import { Delivery } from '../../domain/entities/Delivery';
import type { DeliveryData, DeliveryFilters, DeliveryListResult, DeliveryRepository } from '../../domain/repositories/DeliveryRepository';
import { toCreateInput, toDelivery, toUpdateInput } from '../mappers/DeliveryMapper';

export class PrismaDeliveryRepository implements DeliveryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private mapRow(r: any): DeliveryData {
    const d = toDelivery(r);
    const dto = d.toDTO() as any;
    dto.orderNumero = r.order?.numero;
    dto.clienteNombre = r.order?.clienteNombre;
    dto.domiciliarioNombre = r.domiciliario?.nombre;
    return dto as DeliveryData;
  }

  async list(filters: DeliveryFilters = {}): Promise<DeliveryListResult> {
    const where: string[] = ['d."deleted_at" IS NULL'];
    const params: any[] = [];
    if (filters.estado) {
      params.push(filters.estado);
      where.push(`d.estado = $${params.length}`);
    }
    if (filters.domiciliarioId) {
      params.push(filters.domiciliarioId);
      where.push(`d.domiciliario_id = $${params.length}`);
    }

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 50;
    const offset = (page - 1) * limit;
    const whereSql = where.join(' AND ');

    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT d.*, o.numero AS "order_numero", o."clienteNombre" AS "order_clienteNombre", u.nombre AS "domiciliario_nombre"
      FROM deliveries d
      LEFT JOIN orders o ON o.id = d.order_id
      LEFT JOIN users u ON u.id = d.domiciliario_id
      WHERE ${Prisma.raw(whereSql)}
      ORDER BY d."createdAt" DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const totalRow = await this.prisma.$queryRaw<any[]>`
      SELECT COUNT(*)::int AS count
      FROM deliveries d
      WHERE ${Prisma.raw(whereSql)}
    `;
    const total = totalRow[0]?.count ?? 0;

    return {
      data: rows.map((r) => this.mapRow(r)),
      meta: { total, page, limit },
    };
  }

  async getById(id: string): Promise<Delivery | null> {
    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT d.*, o.numero AS "order_numero", o."clienteNombre" AS "order_clienteNombre", u.nombre AS "domiciliario_nombre"
      FROM deliveries d
      LEFT JOIN orders o ON o.id = d.order_id
      LEFT JOIN users u ON u.id = d.domiciliario_id
      WHERE d.id = ${id} AND d."deleted_at" IS NULL
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) return null;
    return this.mapRow(row) as unknown as Delivery;
  }

  async create(data: DeliveryData): Promise<Delivery> {
    const delivery = new Delivery(data);
    const row = await this.prisma.$queryRaw<any[]>`
      INSERT INTO deliveries (order_id, domiciliario_id, estado, direccion, ciudad, telefono, notas, asignado_en, entregado_en, "createdAt", "updatedAt")
      VALUES (${delivery.orderId}, ${delivery.domiciliarioId}, ${delivery.estado}, ${delivery.direccion}, ${delivery.ciudad}, ${delivery.telefono}, ${delivery.notas}, ${delivery.asignadoEn}, ${delivery.entregadoEn}, NOW(), NOW())
      RETURNING *
    `;
    return toDelivery(row[0]);
  }

  async update(id: string, changes: Partial<DeliveryData>): Promise<Delivery> {
    const data = toUpdateInput(changes) as any;
    const setClauses: string[] = [];
    const params: any[] = [];
    if (data.estado !== undefined) { params.push(data.estado); setClauses.push(`estado = $${params.length}`); }
    if (data.direccion !== undefined) { params.push(data.direccion); setClauses.push(`direccion = $${params.length}`); }
    if (data.ciudad !== undefined) { params.push(data.ciudad); setClauses.push(`ciudad = $${params.length}`); }
    if (data.telefono !== undefined) { params.push(data.telefono); setClauses.push(`telefono = $${params.length}`); }
    if (data.notas !== undefined) { params.push(data.notas); setClauses.push(`notas = $${params.length}`); }
    if (data.asignadoEn !== undefined) { params.push(data.asignadoEn); setClauses.push(`asignado_en = $${params.length}`); }
    if (data.entregadoEn !== undefined) { params.push(data.entregadoEn); setClauses.push(`entregado_en = $${params.length}`); }
    params.push(id);
    setClauses.push(`"updatedAt" = NOW()`);

    const setClausesSql = setClauses.join(', ');
    const rows = await this.prisma.$queryRaw<any[]>`
      UPDATE deliveries SET ${Prisma.raw(setClausesSql)} WHERE id = $${params.length} RETURNING *
    `;
    return toDelivery(rows[0]);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.$executeRaw`UPDATE deliveries SET "deleted_at" = NOW() WHERE id = ${id}`;
  }
}

