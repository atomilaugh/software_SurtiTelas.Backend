import type { AuditLogFilters, CreateAuditLogInput, AuditLogRepository } from '../../domain/repositories/AuditLogRepository';

export class ListAuditLogs {
  constructor(private readonly repo: AuditLogRepository) {}
  execute(filters?: AuditLogFilters) {
    return this.repo.list(filters);
  }
}

export class CreateAuditLog {
  constructor(private readonly repo: AuditLogRepository) {}
  execute(data: CreateAuditLogInput) {
    return this.repo.create(data);
  }
}
