import { Request, Response } from 'express';
import { ok, created } from '@/shared/presentation/http/HttpResponse';
import { parseDto } from '@/shared/presentation/http/validate';
import { webhookUseCases } from '@/modules/webhooks/infrastructure/container/webhookContainer';
import { CreateWebhookSchema, UpdateWebhookSchema } from '@/modules/webhooks/presentation/validators/webhook.validators';

export const listWebhooks = async (req: Request, res: Response) => {
  const filters = { usuarioId: req.user?.id };
  const webhooks = await webhookUseCases.listWebhooks.execute(filters);
  return ok(res, webhooks);
};

export const getWebhook = async (req: Request, res: Response) => {
  const webhook = await webhookUseCases.getWebhookById.execute(req.params.id);
  return ok(res, webhook);
};

export const createWebhook = async (req: Request, res: Response) => {
  const input = parseDto(CreateWebhookSchema, req.body);
  const webhook = await webhookUseCases.createWebhook.execute({ ...input, usuarioId: req.user!.id });
  return created(res, webhook, 'Webhook creado');
};

export const updateWebhook = async (req: Request, res: Response) => {
  const changes = parseDto(UpdateWebhookSchema, req.body);
  const webhook = await webhookUseCases.updateWebhook.execute(req.params.id, changes);
  return ok(res, webhook, 'Webhook actualizado');
};

export const deleteWebhook = async (req: Request, res: Response) => {
  await webhookUseCases.deleteWebhook.execute(req.params.id);
  return ok(res, null, 'Webhook eliminado');
};
