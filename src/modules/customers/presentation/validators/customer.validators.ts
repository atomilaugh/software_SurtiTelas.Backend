import { z } from 'zod';

export const CreateCustomerSchema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  ciudad: z.string().optional(),
  tel: z.string().optional(),
  asesorId: z.string().optional(),
  nit: z.string().optional(),
  cupoTotal: z.number().nonnegative().optional(),
  cupoUsado: z.number().nonnegative().optional(),
  deudaVencida: z.number().nonnegative().optional(),
  isTrustedCustomer: z.boolean().optional(),
  estado: z.enum(['ACTIVO', 'INACTIVO']).optional(),
});

export const UpdateCustomerSchema = CreateCustomerSchema.partial().extend({
  asesorId: z.string().optional(),
});

export const AssignAsesorSchema = z.object({
  asesorId: z.string().min(1, 'asesorId es obligatorio'),
});

export const CustomerFiltersSchema = z.object({
  search: z.string().optional(),
  asesorId: z.string().optional(),
  estado: z.enum(['ACTIVO', 'INACTIVO']).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  cursor: z.string().optional(),
  sort: z.enum(['nombre', 'ciudad', 'createdAt']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});
