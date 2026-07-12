import { UnauthorizedError } from '../../../../shared/domain/errors';
import type { AuthUser } from '../../domain/entities/User';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { PasswordHasher } from '../../domain/services/PasswordHasher';
import type { TokenService } from '../../domain/services/TokenService';

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export class LoginUser {
  constructor(
    private readonly repo: AuthRepository,
    private readonly tokens: TokenService,
    private readonly hasher: PasswordHasher
  ) {}

  async execute(input: { email: string; password: string }): Promise<AuthResult> {
    const user = await this.repo.findByEmail(input.email);
    if (!user || user.estado !== 'ACTIVO') {
      throw new UnauthorizedError('Credenciales inválidas');
    }
    const valid = await this.hasher.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const permissions = await this.repo.findPermissionsByRole(user.role);
    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      role: user.role,
      permissions,
    };

    const accessToken = this.tokens.signAccessToken(authUser);
    const refreshToken = this.tokens.signRefreshToken(authUser);
    const hashedRefresh = await this.hasher.hash(refreshToken);
    await this.repo.updateRefreshToken(user.id, hashedRefresh);

    return { accessToken, refreshToken, user: authUser };
  }
}
