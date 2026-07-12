import { Role, UserStatus } from '@prisma/client';

export interface UserRecord {
  id: string;
  email: string;
  nombre: string;
  telefono?: string | null;
  role: Role;
  estado: UserStatus;
  passwordHash: string;
  refreshToken?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser {
  id: string;
  email: string;
  nombre: string;
  role: Role;
  permissions: string[];
}
