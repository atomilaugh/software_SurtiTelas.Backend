import { describe, it, expect, vi } from 'vitest';
import { LoginUser } from '../../../src/modules/auth/application/use-cases/LoginUser';
import type { AuthRepository } from '../../../src/modules/auth/domain/repositories/AuthRepository';
import type { TokenService } from '../../../src/modules/auth/domain/services/TokenService';
import type { PasswordHasher } from '../../../src/modules/auth/domain/services/PasswordHasher';

describe('LoginUser', () => {
  it('should login with valid credentials', async () => {
    const userRecord = {
      id: '1',
      email: 'test@test.com',
      nombre: 'Test',
      role: 'ADMIN',
      estado: 'ACTIVO',
      passwordHash: 'hashed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const repo: jest.Mocked<AuthRepository> = {
      findByEmail: vi.fn().mockResolvedValue(userRecord as any),
      findById: vi.fn(),
      create: vi.fn(),
      updateRefreshToken: vi.fn(),
      findPermissionsByRole: vi.fn().mockResolvedValue(['users:read']),
      listUsers: vi.fn(),
      findAllPermissions: vi.fn(),
      createPermission: vi.fn(),
      findRolePermissions: vi.fn(),
      assignPermissionToRole: vi.fn(),
      removePermissionFromRole: vi.fn(),
    };

    const tokenService: jest.Mocked<TokenService> = {
      signAccessToken: vi.fn().mockReturnValue('access_token'),
      signRefreshToken: vi.fn().mockReturnValue('refresh_token'),
      verifyAccessToken: vi.fn(),
      verifyRefreshToken: vi.fn(),
    };

    const passwordHasher: jest.Mocked<PasswordHasher> = {
      hash: vi.fn(),
      compare: vi.fn().mockResolvedValue(true),
    };

    const useCase = new LoginUser(repo, tokenService, passwordHasher);
    const result = await useCase.execute({ email: 'test@test.com', password: 'password' });

    expect(result.accessToken).toBe('access_token');
    expect(result.refreshToken).toBe('refresh_token');
    expect(result.user.email).toBe('test@test.com');
  });

  it('should throw error if user not found', async () => {
    const repo: jest.Mocked<AuthRepository> = {
      findByEmail: vi.fn().mockResolvedValue(null),
      findById: vi.fn(),
      create: vi.fn(),
      updateRefreshToken: vi.fn(),
      findPermissionsByRole: vi.fn(),
      listUsers: vi.fn(),
      findAllPermissions: vi.fn(),
      createPermission: vi.fn(),
      findRolePermissions: vi.fn(),
      assignPermissionToRole: vi.fn(),
      removePermissionFromRole: vi.fn(),
    };

    const tokenService: jest.Mocked<TokenService> = {
      generateAccessToken: vi.fn(),
      generateRefreshToken: vi.fn(),
      verifyToken: vi.fn(),
    };

    const passwordHasher: jest.Mocked<PasswordHasher> = {
      hash: vi.fn(),
      compare: vi.fn(),
    };

    const useCase = new LoginUser(repo, tokenService, passwordHasher);
    await expect(useCase.execute({ email: 'test@test.com', password: 'password' })).rejects.toThrow('Credenciales inválidas');
  });
});
