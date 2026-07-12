import { Request, Response } from 'express';
import { ok } from '../../../../shared/presentation/http/HttpResponse';

export const healthCheck = async (_req: Request, res: Response) => {
  return ok(res, {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
};
