import { randomBytes } from 'crypto';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { EmailService } from '../../../shared/domain/services/EmailService';

export class ForgotPassword {
  constructor(private readonly repo: AuthRepository, private readonly emailService: EmailService) {}

  async execute(email: string): Promise<{ message: string }> {
    const user = await this.repo.findByEmail(email);
    if (!user || user.estado !== 'ACTIVO') {
      return { message: 'Si el correo existe, recibirás instrucciones para restablecer tu contraseña' };
    }

    const resetToken = randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    await this.repo.setResetPasswordToken(user.id, resetToken, expires);
    await this.emailService.sendPasswordReset(email, resetToken);

    return { message: 'Si el correo existe, recibirás instrucciones para restablecer tu contraseña' };
  }
}
