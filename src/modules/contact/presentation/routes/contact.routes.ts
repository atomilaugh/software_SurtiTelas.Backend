import { Router } from 'express';
import { asyncHandler } from '../../../../shared/presentation/http/asyncHandler';
import { authenticate } from '../../../auth/presentation/middlewares/authenticate';
import * as controller from '../controllers/contact.controller';

export const contactRoutes = Router();

contactRoutes.post('/', asyncHandler(controller.createContactMessage));

contactRoutes.use(authenticate);
contactRoutes.get('/', asyncHandler(controller.listContactMessages));
contactRoutes.patch('/:id/read', asyncHandler(controller.markAsRead));
