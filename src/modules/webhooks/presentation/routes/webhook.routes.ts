import { Router } from 'express';
import { listWebhooks, getWebhook, createWebhook, updateWebhook, deleteWebhook } from '@/modules/webhooks/presentation/controllers/webhook.controller';
import { authenticate } from '@/modules/auth/presentation/middlewares/authenticate';

const router = Router();

router.use(authenticate);

router.get('/', listWebhooks);
router.get('/:id', getWebhook);
router.post('/', createWebhook);
router.put('/:id', updateWebhook);
router.delete('/:id', deleteWebhook);

export const webhookRouter = router;
