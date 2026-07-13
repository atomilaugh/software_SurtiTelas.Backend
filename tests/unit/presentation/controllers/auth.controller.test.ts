import { describe, it, expect, vi } from 'vitest';
import { Request, Response } from 'express';
import { login, register, refresh, logout, me, listUsers, listPermissions, createPermission, listRolePermissions, assignPermissionToRole, removePermissionFromRole } from '@/modules/auth/presentation/controllers/auth.controller';

vi.mock('@/modules/auth/infrastructure/container/authContainer', () => ({
  authUseCases: {
    login: { execute: vi.fn() },
    register: { execute: vi.fn() },
    refresh: { execute: vi.fn() },
    logout: { execute: vi.fn() },
    getProfile: { execute: vi.fn() },
    listUsers: { execute: vi.fn() },
    getPermissions: { execute: vi.fn() },
    createPermission: { execute: vi.fn() },
    getRolePermissions: { execute: vi.fn() },
    assignPermissionToRole: { execute: vi.fn() },
    removePermissionFromRole: { execute: vi.fn() },
  },
}));

const mockReq = (overrides = {}) => ({ user: { id: 'user-1', role: 'ADMIN', permissions: ['*'] }, body: {}, query: {}, params: {}, ...overrides }) as unknown as Request;
const mockRes = () => {
  const res: Partial<Response> = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  return res as Response;
};

describe('auth.controller', () => {
  it('login should call use case and return ok', async () => {
    const req = mockReq({ body: { email: 'test@test.com', password: 'password' } });
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.login.execute as any).mockResolvedValue({ accessToken: 'token', refreshToken: 'refresh', user: { id: '1' } });

    await login(req, res);

    expect(authUseCases.login.execute).toHaveBeenCalledWith({ email: 'test@test.com', password: 'password' });
    expect(res.json).toHaveBeenCalled();
  });

  it('register should call use case with actor', async () => {
    const req = mockReq({ body: { nombre: 'Test', email: 'test@test.com', password: 'password', role: 'ADMIN' } });
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.register.execute as any).mockResolvedValue({ id: '1', email: 'test@test.com' });

    await register(req, res);

    expect(authUseCases.register.execute).toHaveBeenCalledWith({ nombre: 'Test', email: 'test@test.com', password: 'password', role: 'ADMIN', actor: { id: 'user-1', role: 'ADMIN', permissions: ['*'] } });
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('refresh should call refresh use case', async () => {
    const req = mockReq({ body: { refreshToken: 'refresh-token' } });
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.refresh.execute as any).mockResolvedValue({ accessToken: 'new-token' });

    await refresh(req, res);

    expect(authUseCases.refresh.execute).toHaveBeenCalledWith('refresh-token');
    expect(res.json).toHaveBeenCalled();
  });

  it('logout should call logout use case', async () => {
    const req = mockReq();
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.logout.execute as any).mockResolvedValue(undefined);

    await logout(req, res);

    expect(authUseCases.logout.execute).toHaveBeenCalledWith('user-1');
    expect(res.json).toHaveBeenCalled();
  });

  it('me should return current user', async () => {
    const req = mockReq();
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.getProfile.execute as any).mockResolvedValue({ id: 'user-1', email: 'test@test.com' });

    await me(req, res);

    expect(authUseCases.getProfile.execute).toHaveBeenCalledWith('user-1');
    expect(res.json).toHaveBeenCalled();
  });

  it('listUsers should return paginated users', async () => {
    const req = mockReq({ query: { page: 1, limit: 10 } });
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.listUsers.execute as any).mockResolvedValue({ data: [{ id: '1' }], meta: { total: 1, page: 1, limit: 10 } });

    await listUsers(req, res);

    expect(authUseCases.listUsers.execute).toHaveBeenCalledWith({ page: 1, limit: 10 });
    expect(res.json).toHaveBeenCalled();
  });

  it('listPermissions should return permissions', async () => {
    const req = mockReq();
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.getPermissions.execute as any).mockResolvedValue([{ id: '1', code: 'catalog:read' }]);

    await listPermissions(req, res);

    expect(authUseCases.getPermissions.execute).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalled();
  });

  it('createPermission should create permission', async () => {
    const req = mockReq({ body: { code: 'catalog:read', description: 'Read catalog', module: 'catalog' } });
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.createPermission.execute as any).mockResolvedValue({ id: '1', code: 'catalog:read' });

    await createPermission(req, res);

    expect(authUseCases.createPermission.execute).toHaveBeenCalledWith('catalog:read', 'Read catalog', 'catalog');
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('listRolePermissions should return role permissions', async () => {
    const req = mockReq({ params: { role: 'ADMIN' } });
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.getRolePermissions.execute as any).mockResolvedValue([{ id: '1', code: 'catalog:read' }]);

    await listRolePermissions(req, res);

    expect(authUseCases.getRolePermissions.execute).toHaveBeenCalledWith('ADMIN');
    expect(res.json).toHaveBeenCalled();
  });

  it('assignPermissionToRole should assign permission', async () => {
    const req = mockReq({ params: { role: 'ADMIN' }, body: { permissionId: 'perm-1' } });
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.assignPermissionToRole.execute as any).mockResolvedValue(undefined);

    await assignPermissionToRole(req, res);

    expect(authUseCases.assignPermissionToRole.execute).toHaveBeenCalledWith('ADMIN', 'perm-1');
    expect(res.json).toHaveBeenCalled();
  });

  it('removePermissionFromRole should remove permission', async () => {
    const req = mockReq({ params: { role: 'ADMIN' }, body: { permissionId: 'perm-1' } });
    const res = mockRes();
    const { authUseCases } = await import('@/modules/auth/infrastructure/container/authContainer');
    (authUseCases.removePermissionFromRole.execute as any).mockResolvedValue(undefined);

    await removePermissionFromRole(req, res);

    expect(authUseCases.removePermissionFromRole.execute).toHaveBeenCalledWith('ADMIN', 'perm-1');
    expect(res.json).toHaveBeenCalled();
  });
});
