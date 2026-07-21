import { Request, Response } from 'express';
import { ok, created } from '../../../../shared/presentation/http/HttpResponse';
import { parseDto } from '../../../../shared/presentation/http/validate';
import { ReceiptFiltersSchema, CreateReceiptSchema } from '../validators/receipt.validators';
import { PrismaClient, Prisma } from '@prisma/client';
import type { Receipt } from '../../domain/entities/Receipt';

const prisma = new PrismaClient();

const receiptRepo = {
  async list(filters: { customerId?: string; orderId?: string }): Promise<Receipt[]> {
    const where: string[] = ['r."deleted_at" IS NULL'];
    const params: any[] = [];
    if (filters.customerId) {
      params.push(filters.customerId);
      where.push(`r.customer_id = $${params.length}`);
    }
    if (filters.orderId) {
      params.push(filters.orderId);
      where.push(`r.order_id = $${params.length}`);
    }
    const whereSql = where.join(' AND ');

    const rows = await prisma.$queryRaw<any[]>`
      SELECT r.id, r."order_id", r."customer_id", r.numero, r.total, r.concepto, r.notas, r."emitidoPor", r."emitidoAt", r."createdAt", r."updatedAt"
      FROM receipts r
      WHERE ${Prisma.raw(whereSql)}
      ORDER BY r."emitidoAt" DESC
    `;

    return rows.map((row) => ({
      id: row.id,
      orderId: row.order_id ?? undefined,
      customerId: row.customer_id,
      numero: row.numero,
      total: Number(row.total),
      concepto: row.concepto,
      notas: row.notas ?? undefined,
      emitidoPor: row.emitidoPor ?? undefined,
      emitidoAt: row.emitidoAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    })) as unknown as Receipt[];
  },
  async getById(id: string): Promise<Receipt | null> {
    const rows = await prisma.$queryRaw<any[]>`
      SELECT r.id, r."order_id", r."customer_id", r.numero, r.total, r.concepto, r.notas, r."emitidoPor", r."emitidoAt", r."createdAt", r."updatedAt"
      FROM receipts r
      WHERE r.id = ${id} AND r."deleted_at" IS NULL
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      orderId: row.order_id ?? undefined,
      customerId: row.customer_id,
      numero: row.numero,
      total: Number(row.total),
      concepto: row.concepto,
      notas: row.notas ?? undefined,
      emitidoPor: row.emitidoPor ?? undefined,
      emitidoAt: row.emitidoAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    } as unknown as Receipt;
  },
  async create(input: { orderId?: string; customerId: string; numero: string; total: number; concepto: string; notas?: string; emitidoPor?: string }): Promise<Receipt> {
    const row = await prisma.$queryRaw<any[]>`
      INSERT INTO receipts (order_id, customer_id, numero, total, concepto, notas, "emitidoPor", "emitidoAt", "createdAt", "updatedAt")
      VALUES (${input.orderId}, ${input.customerId}, ${input.numero}, ${input.total}, ${input.concepto}, ${input.notas}, ${input.emitidoPor}, NOW(), NOW(), NOW())
      RETURNING id, order_id, customer_id, numero, total, concepto, notas, "emitidoPor", "emitidoAt", "createdAt", "updatedAt"
    `;
    const r = row[0];
    return {
      id: r.id,
      orderId: r.order_id ?? undefined,
      customerId: r.customer_id,
      numero: r.numero,
      total: Number(r.total),
      concepto: r.concepto,
      notas: r.notas ?? undefined,
      emitidoPor: r.emitidoPor ?? undefined,
      emitidoAt: r.emitidoAt,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    } as unknown as Receipt;
  },
};

class ListReceipts {
  constructor(private repo: typeof receiptRepo) {}
  async execute(filters: { customerId?: string; orderId?: string }): Promise<Receipt[]> {
    return this.repo.list(filters);
  }
}

class GetReceiptById {
  constructor(private repo: typeof receiptRepo) {}
  async execute(id: string): Promise<Receipt | null> {
    return this.repo.getById(id);
  }
}

class CreateReceipt {
  constructor(private repo: typeof receiptRepo) {}
  async execute(input: { orderId?: string; customerId: string; numero: string; total: number; concepto: string; notas?: string; emitidoPor?: string }): Promise<Receipt> {
    return this.repo.create(input);
  }
}

const receiptUseCases = {
  listReceipts: new ListReceipts(receiptRepo),
  getReceiptById: new GetReceiptById(receiptRepo),
  createReceipt: new CreateReceipt(receiptRepo),
};

export const listReceipts = async (req: Request, res: Response) => {
  const filters = parseDto(ReceiptFiltersSchema, req.query);
  if (req.user?.role === 'CLIENTE') {
    filters.customerId = req.user.id;
  }
  const data = await receiptUseCases.listReceipts.execute(filters);
  return ok(res, data);
};

export const getReceipt = async (req: Request, res: Response) => {
  const receipt = await receiptUseCases.getReceiptById.execute(req.params.id);
  if (!receipt) {
    return ok(res, { success: false, error: 'not_found', message: 'Recibo no encontrado' });
  }
  return ok(res, receipt);
};

export const createReceipt = async (req: Request, res: Response) => {
  const input = parseDto(CreateReceiptSchema, req.body);
  const receipt = await receiptUseCases.createReceipt.execute({
    ...input,
    emitidoPor: req.user?.nombre,
  });
  return created(res, receipt, 'Recibo creado');
};
