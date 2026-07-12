import { Role } from '@prisma/client';
import { ConflictError, ForbiddenError } from '../../../../shared/domain/errors';
import type { AuthUser } from '../../domain/entities/User';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { PasswordHasher } from '../../domain/services/PasswordHasher';

export class RegisterUser {
  constructor(private readonly repo: AuthRepository, private readonly hasher: PasswordHasher) {}

  async execute(input: {
    nombre: string;
    email: string;
    password: string;
    role: Role;
    telefono?: string;
    actor: AuthUser;
  }): Promise<AuthUser> {
    if (input.actor.role !== Role.ADMIN) {
      throw new ForbiddenError('Solo un administrador puede registrar usuarios');
    }

    const existing = await this.repo.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('El correo ya está registrado');
    }

    const passwordHash = await this.hasher.hash(input.password);
    const user = await this.repo.create({
      email: input.email,
      nombre: input.nombre,
      passwordHash,
      role: input.role,
      telefono: input.telefono,
    });

    const permissions = await this.repo.findPermissionsByRole(user.role);
    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      role: user.role,
      permissions,
    };
  }
}
