import type { Env } from '../../config.js';
import { AppError } from '../../utils/AppError.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { signToken } from '../../utils/jwt.js';
import type { AuthRepository } from './auth.repository.js';
import type { AuditService } from '../audit/audit.service.js';

export class AuthService {
  constructor(
    private readonly users: AuthRepository,
    private readonly audit: AuditService | null,
    private readonly env: Env
  ) {}

  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    if (!user) {
      throw new AppError(401, 'Invalid credentials');
    }
    const ok = await verifyPassword(password, user.password);
    if (!ok) {
      throw new AppError(401, 'Invalid credentials');
    }
    if (user.active === false) {
      throw new AppError(403, 'Account is deactivated');
    }
    const token = signToken(this.env, {
      sub: user.id,
      role: user.role,
      email: user.email,
      collegeId: user.collegeId,
    });
    await this.audit?.log({
      userId: user.id,
      action: 'LOGIN',
      entity: 'users',
      entityId: user.id,
    });
    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }

  async getMe(userId: string) {
    const user = await this.users.findById(userId);
    if (!user || user.active === false) {
      throw new AppError(401, 'Unauthorized');
    }
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  async logout(userId: string) {
    await this.audit?.log({
      userId,
      action: 'LOGOUT',
      entity: 'users',
      entityId: userId,
    });
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.users.findById(userId);
    if (!user || user.active === false) {
      throw new AppError(401, 'Unauthorized');
    }
    const ok = await verifyPassword(currentPassword, user.password);
    if (!ok) {
      throw new AppError(400, 'Current password is incorrect');
    }
    const hashed = await hashPassword(newPassword);
    await this.users.updatePassword(userId, hashed);
    await this.audit?.log({
      userId,
      action: 'CHANGE_PASSWORD',
      entity: 'users',
      entityId: userId,
    });
    return { success: true };
  }
}
