import { Request, Response } from 'express';
import { created, ok } from '../../../../shared/presentation/http/HttpResponse';
import { buildPaginationMeta } from '../../../../shared/presentation/http/PaginatedResponse';
import { parseDto } from '../../../../shared/presentation/http/validate';
import { authUseCases } from '../../infrastructure/container/authContainer';
import { LoginSchema, RefreshSchema, RegisterSchema, UserFiltersSchema } from '../validators/auth.validators';
import { AssignPermissionSchema, CreatePermissionSchema } from '../validators/permission.validators';

export const login = async (req: Request, res: Response) => {
  const { email, password } = parseDto(LoginSchema, req.body);
  const result = await authUseCases.login.execute({ email, password });
  return ok(res, result, 'Sesión iniciada');
};

export const register = async (req: Request, res: Response) => {
  const input = parseDto(RegisterSchema, req.body);
  const user = await authUseCases.register.execute({ ...input, actor: req.user! });
  return created(res, user, 'Usuario registrado');
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = parseDto(RefreshSchema, req.body);
  const result = await authUseCases.refresh.execute(refreshToken);
  return ok(res, result);
};

export const logout = async (req: Request, res: Response) => {
  await authUseCases.logout.execute(req.user!.id);
  return ok(res, null, 'Sesión cerrada');
};

export const me = async (req: Request, res: Response) => {
  const user = await authUseCases.getProfile.execute(req.user!.id);
  return ok(res, user);
};

export const listUsers = async (req: Request, res: Response) => {
  const filters = parseDto(UserFiltersSchema, req.query);
  const result = await authUseCases.listUsers.execute(filters);
  const meta = buildPaginationMeta(
    result.meta.total,
    result.meta.page,
    result.meta.limit,
    req.originalUrl,
    { search: filters.search, role: filters.role, estado: filters.estado, sort: filters.sort, order: filters.order }
  );
  return ok(res, { data: result.data, meta });
};

export const listPermissions = async (_req: Request, res: Response) => {
  const permissions = await authUseCases.getPermissions.execute();
  return ok(res, permissions);
};

export const createPermission = async (req: Request, res: Response) => {
  const input = parseDto(CreatePermissionSchema, req.body);
  const permission = await authUseCases.createPermission.execute(input.code, input.description, input.module);
  return created(res, permission, 'Permiso creado');
};

export const listRolePermissions = async (req: Request, res: Response) => {
  const role = req.params.role as 'ADMIN' | 'ASESOR' | 'DOMICILIARIO' | 'CLIENTE';
  const permissions = await authUseCases.getRolePermissions.execute(role);
  return ok(res, permissions);
};

export const assignPermissionToRole = async (req: Request, res: Response) => {
  const role = req.params.role as 'ADMIN' | 'ASESOR' | 'DOMICILIARIO' | 'CLIENTE';
  const { permissionId } = parseDto(AssignPermissionSchema, req.body);
  await authUseCases.assignPermissionToRole.execute(role, permissionId);
  return ok(res, null, 'Permiso asignado al rol');
};

export const removePermissionFromRole = async (req: Request, res: Response) => {
  const role = req.params.role as 'ADMIN' | 'ASESOR' | 'DOMICILIARIO' | 'CLIENTE';
  const { permissionId } = parseDto(AssignPermissionSchema, req.body);
  await authUseCases.removePermissionFromRole.execute(role, permissionId);
  return ok(res, null, 'Permiso eliminado del rol');
};
