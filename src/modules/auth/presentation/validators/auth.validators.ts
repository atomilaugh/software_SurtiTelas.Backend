import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(100),
});

export const RegisterSchema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  email: z.string().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
  role: z.enum(['ADMIN', 'ASESOR', 'DOMICILIARIO', 'CLIENTE']),
  telefono: z.string().optional(),
});

export const RefreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token requerido'),
});

export const UserFiltersSchema = z.object({
  search: z.string().optional(),
  role: z.enum(['ADMIN', 'ASESOR', 'DOMICILIARIO', 'CLIENTE']).optional(),
  estado: z.enum(['ACTIVO', 'INACTIVO']).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  sort: z.enum(['nombre', 'email', 'createdAt']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});
