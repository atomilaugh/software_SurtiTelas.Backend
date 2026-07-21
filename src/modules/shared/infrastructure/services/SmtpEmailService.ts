import nodemailer, { type SendMailOptions } from 'nodemailer';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
  fromEmail: string;
}

export class SmtpEmailService {
  private readonly config: SmtpConfig;
  private transporter: nodemailer.Transporter<SendMailOptions> | null = null;

  constructor(config: SmtpConfig) {
    this.config = config;
  }

  private getTransporter(): nodemailer.Transporter<SendMailOptions> {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: this.config.host,
        port: this.config.port,
        secure: this.config.secure,
        auth: {
          user: this.config.user,
          pass: this.config.pass,
        },
      });
    }
    return this.transporter;
  }

  async sendPasswordReset(email: string, token: string): Promise<void> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

    if (!this.config.user || !this.config.pass) {
      console.log(`[EMAIL] Password reset for ${email}: ${resetUrl}`);
      return;
    }

    const mailOptions: SendMailOptions = {
      from: {
        name: this.config.fromName,
        address: this.config.fromEmail,
      },
      to: email,
      subject: 'Recupera tu contraseña - SurtiTelas',
      text: `Hola,

Has solicitado recuperar tu contraseña en SurtiTelas.
Haz clic en el siguiente enlace para restablecerla:

${resetUrl}

Este enlace expirará en 1 hora.

Si no solicitaste este cambio, ignora este correo.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Recupera tu contraseña</h2>
          <p>Hola,</p>
          <p>Has solicitado recuperar tu contraseña en <strong>SurtiTelas</strong>.</p>
          <p style="margin: 24px 0;">
            <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
              Restablecer contraseña
            </a>
          </p>
          <p style="color: #6b7280; font-size: 14px;">
            Este enlace expirará en 1 hora. Si no solicitaste este cambio, ignora este correo.
          </p>
        </div>
      `,
    };

    try {
      await this.getTransporter().sendMail(mailOptions);
      console.log(`[EMAIL] Password reset email sent to ${email}`);
    } catch (error) {
      console.error(`[EMAIL] Failed to send password reset to ${email}:`, error);
      throw new Error('No se pudo enviar el correo de recuperación');
    }
  }
}
