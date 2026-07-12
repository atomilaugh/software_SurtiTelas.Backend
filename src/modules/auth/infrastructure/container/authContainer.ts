import { prisma } from '../../../../config/database';
import { BcryptPasswordHasher } from '../services/BcryptPasswordHasher';
import { JwtTokenService } from '../services/JwtTokenService';
import { PrismaAuthRepository } from '../repositories/PrismaAuthRepository';
import { LoginUser } from '../../application/use-cases/LoginUser';
import { RegisterUser } from '../../application/use-cases/RegisterUser';
import { RefreshToken } from '../../application/use-cases/RefreshToken';
import { GetProfile, Logout } from '../../application/use-cases/ProfileUseCases';
import { ListUsers } from '../../application/use-cases/ListUsers';
import {
  AssignPermissionToRole,
  CreatePermission,
  GetPermissions,
  GetRolePermissions,
  RemovePermissionFromRole,
} from '../../application/use-cases/ManagePermissions';

const authRepository = new PrismaAuthRepository(prisma);
const tokenService = new JwtTokenService();
const passwordHasher = new BcryptPasswordHasher();

export const authUseCases = {
  login: new LoginUser(authRepository, tokenService, passwordHasher),
  register: new RegisterUser(authRepository, passwordHasher),
  refresh: new RefreshToken(authRepository, tokenService, passwordHasher),
  getProfile: new GetProfile(authRepository),
  logout: new Logout(authRepository),
  listUsers: new ListUsers(authRepository),
  getPermissions: new GetPermissions(authRepository),
  createPermission: new CreatePermission(authRepository),
  getRolePermissions: new GetRolePermissions(authRepository),
  assignPermissionToRole: new AssignPermissionToRole(authRepository),
  removePermissionFromRole: new RemovePermissionFromRole(authRepository),
};

export { tokenService };
