import { z } from 'zod';

export const CreateWebhookSchema = z.object({
  url: z.string().url('La URL debe ser válida'),
  secret: z.string().optional(),
  events: z.array(z.string()).min(1, 'Debe seleccionar al menos un evento'),
});

export const UpdateWebhookSchema = CreateWebhookSchema.partial();
