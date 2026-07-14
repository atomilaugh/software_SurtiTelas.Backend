import { z } from 'zod';

export const CreateOrderSchema = z.object({
  clienteId: z.string().min(1, 'clienteId es obligatorio'),
  asesorId: z.string().min(1).optional(),
  itemsList: z
    .array(
      z.object({
        productId: z.string().optional(),
        nombre: z.string().min(1, 'El item requiere nombre'),
        precio: z.number().nonnegative('Precio no negativo'),
        cantidad: z.number().int().positive('Cantidad positiva'),
      })
    )
    .min(1, 'El pedido requiere al menos un item'),
  prioridad: z.enum(['Estándar', 'Prioritario']).optional(),
  observaciones: z.string().optional(),
});

export const UpdateOrderStatusSchema = z.object({
  estado: z.enum([
    'Nuevo',
    'En producción',
    'Listo',
    'Despachado',
    'En camino',
    'Entregado',
    'Cancelado',
  ]),
});

export const AssignDomiciliarioSchema = z.object({
  domiciliarioId: z.string().min(1, 'domiciliarioId es obligatorio'),
});

export const OrderFiltersSchema = z.object({
  estado: z.enum(['Nuevo', 'En producción', 'Listo', 'Despachado', 'En camino', 'Entregado', 'Cancelado']).optional(),
  clienteId: z.string().optional(),
  asesorId: z.string().optional(),
  desde: z.string().optional(),
  hasta: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  cursor: z.string().optional(),
  sort: z.enum(['fecha', 'total', 'estado']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});
