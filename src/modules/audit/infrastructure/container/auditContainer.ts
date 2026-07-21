import { prisma } from '../../../../config/database';
import { PrismaAuditLogRepository } from '../repositories/PrismaAuditLogRepository';
import { CreateAuditLog, ListAuditLogs } from '../../application/use-cases/AuditLogUseCases';

const auditLogRepository = new PrismaAuditLogRepository(prisma);

export const auditUseCases = {
  listAuditLogs: new ListAuditLogs(auditLogRepository),
  createAuditLog: new CreateAuditLog(auditLogRepository),
};
