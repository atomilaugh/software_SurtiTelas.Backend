import { describe, it, expect, vi } from 'vitest';
import { RegisterUser } from '../../../src/modules/auth/application/use-cases/RegisterUser';
import type { AuthRepository } from '../../../src/modules/auth/domain/repositories/AuthRepository';
import type { PasswordHasher } from '../../../src/modules/auth/domain/services/PasswordHasher';

describe('RegisterUser', () => {
  it('should register a new user', async () => {
    const userRecord = {
      id: '1',
      email: 'test@test.com',
      nombre: 'Test',
      role: 'CLIENTE',
      estado: 'ACTIVO',
      passwordHash: 'hashed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const repo: jest.Mocked<AuthRepository> = {
      create: vi.fn().mockResolvedValue(userRecord as any),
      findByEmail: vi.fn(),
      findById: vi.fn(),
      updateRefreshToken: vi.fn(),
      findPermissionsByRole: vi.fn(),
      listUsers: vi.fn(),
      findAllPermissions: vi.fn(),
      createPermission: vi.fn(),
      findRolePermissions: vi.fn(),
      assignPermissionToRole: vi.fn(),
      removePermissionFromRole: vi.fn(),
    };

    const passwordHasher: jest.Mocked<PasswordHasher> = {
      hash: vi.fn().mockResolvedValue('hashed'),
      compare: vi.fn(),
    };

    const useCase = new RegisterUser(repo, passwordHasher);
    const result = await useCase.execute({
      nombre: 'Test',
      email: 'test@test.com',
      password: 'password123',
      role: 'CLIENTE',
      actor: { id: 'admin', role: 'ADMIN' } as any,
    });

    expect(result.email).toBe('test@test.com');
    expect(result.role).toBe('CLIENTE');
    expect(repo.create).toHaveBeenCalled();
  });
});
