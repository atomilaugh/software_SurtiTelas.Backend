import { Role } from '@prisma/client';
import type { UserRecord } from '../entities/User';

export interface CreateUserInput {
  email: string;
  nombre: string;
  passwordHash: string;
  role: Role;
  telefono?: string;
}

export interface PermissionData {
  id: string;
  code: string;
  description: string;
  module: string;
}

export interface RolePermissionData {
  role: Role;
  permissionId: string;
  permission: PermissionData;
}

export interface UserFilters {
  search?: string;
  role?: Role;
  estado?: 'ACTIVO' | 'INACTIVO';
  page?: number;
  limit?: number;
  sort?: 'nombre' | 'email' | 'createdAt';
  order?: 'asc' | 'desc';
}

export interface AuthRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  create(input: CreateUserInput): Promise<UserRecord>;
  updateRefreshToken(id: string, token: string | null): Promise<void>;
  findPermissionsByRole(role: Role): Promise<string[]>;
  listUsers(filters?: UserFilters): Promise<{ data: UserRecord[]; meta: { total: number; page: number; limit: number } }>;

  findAllPermissions(): Promise<PermissionData[]>;
  createPermission(code: string, description: string, module: string): Promise<PermissionData>;
  findRolePermissions(role: Role): Promise<RolePermissionData[]>;
  assignPermissionToRole(role: Role, permissionId: string): Promise<void>;
  removePermissionFromRole(role: Role, permissionId: string): Promise<void>;
  delete(id: string): Promise<void>;
}
