import { Role, UserStatus } from '@prisma/client';

export interface PublicUser {
  id: string;
  email: string;
  nombre: string;
  telefono?: string | null;
  role: Role;
  estado: UserStatus;
  createdAt: Date;
}
