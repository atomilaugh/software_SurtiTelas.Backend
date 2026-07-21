import { z } from 'zod';

export const NotificationFiltersSchema = z.object({
  leida: z.boolean().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  cursor: z.string().optional(),
  sort: z.enum(['createdAt', 'leida']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});
