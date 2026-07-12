import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import { Role } from '@prisma/client';

export class GetPermissions {
  constructor(private readonly repo: AuthRepository) {}
  execute() {
    return this.repo.findAllPermissions();
  }
}

export class CreatePermission {
  constructor(private readonly repo: AuthRepository) {}
  execute(code: string, description: string, module: string) {
    return this.repo.createPermission(code, description, module);
  }
}

export class GetRolePermissions {
  constructor(private readonly repo: AuthRepository) {}
  execute(role: Role) {
    return this.repo.findRolePermissions(role);
  }
}

export class AssignPermissionToRole {
  constructor(private readonly repo: AuthRepository) {}
  execute(role: Role, permissionId: string) {
    return this.repo.assignPermissionToRole(role, permissionId);
  }
}

export class RemovePermissionFromRole {
  constructor(private readonly repo: AuthRepository) {}
  execute(role: Role, permissionId: string) {
    return this.repo.removePermissionFromRole(role, permissionId);
  }
}
