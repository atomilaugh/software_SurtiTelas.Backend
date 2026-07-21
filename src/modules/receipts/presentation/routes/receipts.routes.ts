import { Router } from 'express';
import { authenticate } from '../../../auth/presentation/middlewares/authenticate';
import { requirePermission } from '../../../auth/presentation/middlewares/authorize';
import { listReceipts, getReceipt, createReceipt } from '../controllers/receipt.controller';

const router = Router();

router.use(authenticate);

router.get('/', requirePermission('receipts:read'), listReceipts);
router.get('/:id', requirePermission('receipts:read'), getReceipt);
router.post('/', requirePermission('receipts:create'), createReceipt);

export const receiptsRoutes = router;
