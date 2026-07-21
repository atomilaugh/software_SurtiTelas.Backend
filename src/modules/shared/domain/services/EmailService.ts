export interface EmailService {
  sendPasswordReset(email: string, token: string): Promise<void>;
}
