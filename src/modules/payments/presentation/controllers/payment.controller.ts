import { Request, Response } from 'express';
import { ok, created } from '../../../../shared/presentation/http/HttpResponse';
import { parseDto } from '../../../../shared/presentation/http/validate';
import { PaymentFiltersSchema, CreatePaymentSchema, UpdatePaymentStatusSchema } from '../validators/payment.validators';
import { paymentUseCases } from '../../infrastructure/container/paymentContainer';
import type { PaymentStatus } from '../../domain/entities/Payment';

export const listPayments = async (req: Request, res: Response) => {
  const filters = parseDto(PaymentFiltersSchema, req.query);
  if (req.user?.role === 'ASESOR') {
    filters.asesorId = req.user.id;
  } else if (req.user?.role === 'CLIENTE') {
    filters.customerId = req.user.id;
  }
  const data = await paymentUseCases.listPayments.execute(filters as { customerId?: string; asesorId?: string; status?: PaymentStatus });
  return ok(res, data);
};

export const getPayment = async (req: Request, res: Response) => {
  const payment = await paymentUseCases.getPaymentById.execute(req.params.id);
  if (!payment) {
    return ok(res, { success: false, error: 'not_found', message: 'Pago no encontrado' });
  }
  return ok(res, payment);
};

export const createPayment = async (req: Request, res: Response) => {
  const input = parseDto(CreatePaymentSchema, req.body);
  const payment = await paymentUseCases.createPayment.execute({
    ...input,
    asesorId: req.user?.role === 'ASESOR' ? req.user.id : input.asesorId,
  });
  return created(res, payment, 'Pago creado');
};

export const updatePaymentStatus = async (req: Request, res: Response) => {
  const { status } = parseDto(UpdatePaymentStatusSchema, req.body);
  const payment = await paymentUseCases.updatePaymentStatus.execute(req.params.id, status);
  return ok(res, payment, 'Estado del pago actualizado');
};
