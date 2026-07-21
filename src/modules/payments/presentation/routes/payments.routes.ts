import { Router } from 'express';
import { authenticate } from '../../../auth/presentation/middlewares/authenticate';
import { requirePermission } from '../../../auth/presentation/middlewares/authorize';
import { listPayments, getPayment, createPayment, updatePaymentStatus } from '../controllers/payment.controller';

const router = Router();

router.use(authenticate);

router.get('/', requirePermission('payments:read'), listPayments);
router.get('/:id', requirePermission('payments:read'), getPayment);
router.post('/', requirePermission('payments:create'), createPayment);
router.patch('/:id/status', requirePermission('payments:update'), updatePaymentStatus);

export const paymentsRoutes = router;
