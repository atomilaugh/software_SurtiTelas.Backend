import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { created, ok } from '../../../../shared/presentation/http/HttpResponse';
import { parseDto } from '../../../../shared/presentation/http/validate';
import { PrismaContactMessageRepository } from '../../infrastructure/repositories/PrismaContactMessageRepository';
import { CreateContactSchema, ListContactSchema } from '../validators/contact.validators';

const prisma = new PrismaClient();
const contactRepository = new PrismaContactMessageRepository(prisma);

export const createContactMessage = async (req: Request, res: Response) => {
  const input = parseDto(CreateContactSchema, req.body);
  const message = await contactRepository.create(input);
  return created(res, message, 'Mensaje de contacto enviado');
};

export const listContactMessages = async (req: Request, res: Response) => {
  const filters = parseDto(ListContactSchema, req.query);
  const messages = await contactRepository.list(filters);
  return ok(res, messages);
};

export const markAsRead = async (req: Request, res: Response) => {
  const message = await contactRepository.markAsRead(req.params.id);
  return ok(res, message, 'Mensaje marcado como leído');
};
