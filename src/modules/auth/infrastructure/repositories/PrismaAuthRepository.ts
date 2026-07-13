import { Prisma, PrismaClient, Role } from '@prisma/client';
import { NotFoundError } from '../../../../shared/domain/errors';
import type { AuthRepository, CreateUserInput, PermissionData, RolePermissionData } from '../../domain/repositories/AuthRepository';
import type { UserRecord } from '../../domain/entities/User';

const toRecord = (u: {
  id: string;
  email: string;
  passwordHash: string;
  nombre: string;
  telefono?: string | null;
  role: Role;
  estado: 'ACTIVO' | 'INACTIVO';
  refreshToken?: string | null;
  createdAt: Date;
  updatedAt: Date;
}): UserRecord => ({
  id: u.id,
  email: u.email,
  nombre: u.nombre,
  telefono: u.telefono,
  role: u.role,
  estado: u.estado,
  passwordHash: u.passwordHash,
  refreshToken: u.refreshToken,
  createdAt: u.createdAt,
  updatedAt: u.updatedAt,
});

export class PrismaAuthRepository implements AuthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    const user = await this.prisma.user.findFirst({ where: { email, deletedAt: null } });
    return user ? toRecord(user) : null;
  }

  async findById(id: string): Promise<UserRecord | null> {
    const user = await this.prisma.user.findFirst({ where: { id, deletedAt: null } });
    return user ? toRecord(user) : null;
  }

  async create(input: CreateUserInput): Promise<UserRecord> {
    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        nombre: input.nombre,
        passwordHash: input.passwordHash,
        role: input.role,
        telefono: input.telefono,
      },
    });
    return toRecord(user);
  }

  async updateRefreshToken(id: string, token: string | null): Promise<void> {
    await this.prisma.user.update({ where: { id }, data: { refreshToken: token } });
  }

  async findPermissionsByRole(role: Role): Promise<string[]> {
    const rows = await this.prisma.rolePermission.findMany({
      where: { role },
      include: { permission: true },
    });
    return rows.map((r) => r.permission.code);
  }

  async listUsers(filters: {
    search?: string;
    role?: Role;
    estado?: 'ACTIVO' | 'INACTIVO';
    page?: number;
    limit?: number;
    sort?: 'nombre' | 'email' | 'createdAt';
    order?: 'asc' | 'desc';
  } = {}): Promise<{ data: UserRecord[]; meta: { total: number; page: number; limit: number } }> {
    const where: Prisma.UserWhereInput = { deletedAt: null };
    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.role) where.role = filters.role;
    if (filters.estado) where.estado = filters.estado;

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 50;
    const sort = filters.sort ?? 'createdAt';
    const order = filters.order ?? 'desc';

    const orderBy: Record<string, 'asc' | 'desc'> = { [sort]: order };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        orderBy: orderBy as Prisma.UserOrderByWithRelationInput,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: rows.map(toRecord),
      meta: { total, page, limit },
    };
  }

  async findAllPermissions(): Promise<PermissionData[]> {
    const permissions = await this.prisma.permission.findMany({
      orderBy: { module: 'asc' },
    });
    return permissions.map((p) => ({
      id: p.id,
      code: p.code,
      description: p.description,
      module: p.module,
    }));
  }

  async createPermission(code: string, description: string, module: string): Promise<PermissionData> {
    const permission = await this.prisma.permission.create({
      data: { code, description, module },
    });
    return {
      id: permission.id,
      code: permission.code,
      description: permission.description,
      module: permission.module,
    };
  }

  async findRolePermissions(role: Role): Promise<RolePermissionData[]> {
    const rows = await this.prisma.rolePermission.findMany({
      where: { role },
      include: { permission: true },
    });
    return rows.map((r) => ({
      role,
      permissionId: r.permissionId,
      permission: {
        id: r.permission.id,
        code: r.permission.code,
        description: r.permission.description,
        module: r.permission.module,
      },
    }));
  }

  async assignPermissionToRole(role: Role, permissionId: string): Promise<void> {
    await this.prisma.rolePermission.create({
      data: { role, permissionId },
    });
  }

  async removePermissionFromRole(role: Role, permissionId: string): Promise<void> {
    await this.prisma.rolePermission.delete({
      where: { role_permissionId: { role, permissionId } },
    });
  }

  async delete(id: string): Promise<void> {
    const existing = await this.findById(id);
    if (!existing) throw new NotFoundError('Usuario no encontrado');
    await this.prisma.user.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
