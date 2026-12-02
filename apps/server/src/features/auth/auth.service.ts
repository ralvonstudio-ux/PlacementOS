import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { userRepository } from '../users/user.repository';
import { tokenService, AccessTokenPayload } from './token.service';
import { UnauthorizedError, ValidationError } from '../../middlewares/errorHandler';
import { loginSchema, changePasswordSchema, updateMeSchema } from '../users/user.validation';
import { logger } from '../../lib/logger';

const SALT_ROUNDS = 12;

export const authService = {
  async login(
    rawInput: unknown,
    ip?: string
  ): Promise<{
    accessToken: string; refreshToken: string; sessionId: string; user: AccessTokenPayload;
  }> {
    const { identifier: rawIdentifier, password } = loginSchema.parse(rawInput);
    const identifier = rawIdentifier.trim().toLowerCase();

    const user = identifier.includes('@')
      ? await userRepository.findByEmail(identifier)
      : await userRepository.findByUsername(identifier);
    if (!user) {
      logger.warn('Login failed: user not found', { identifier, ip });
      throw new UnauthorizedError('Invalid credentials');
    }

    if (user.status !== 'active') {
      logger.warn('Login failed: inactive user', { identifier, ip });
      throw new UnauthorizedError('Account is inactive. Contact your administrator.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      logger.warn('Login failed: wrong password', { identifier, ip });
      throw new UnauthorizedError('Invalid credentials');
    }

    userRepository.updateLastLogin(user._id.toString()).catch((err: unknown) => {
      logger.error('updateLastLogin failed', { userId: user._id.toString(), err });
    });

    const payload: AccessTokenPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      instituteId: user.instituteId,
      firstName: user.firstName,
      lastName: user.lastName,
      ...(user.mustResetPassword ? { mustResetPassword: true } : {}),
    };

    const accessToken = tokenService.generateAccessToken(payload);
    const sessionId = crypto.randomUUID();
    const refreshToken = tokenService.generateRefreshToken({ ...payload, tokenVersion: user.tokenVersion, sessionId });

    logger.info('Login success', { userId: payload.userId, email: user.email, ip });

    return { accessToken, refreshToken, sessionId, user: payload };
  },

  async refresh(rawToken: string, expectedSessionId: string): Promise<{ accessToken: string; refreshToken: string }> {
    let decoded;
    try {
      decoded = tokenService.verifyRefreshToken(rawToken);
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    if (decoded.sessionId !== expectedSessionId) {
      throw new UnauthorizedError('Session mismatch — please log in again');
    }

    const user = await userRepository.findByIdForAuth(decoded.userId);
    if (!user) throw new UnauthorizedError('User not found');
    if (user.status !== 'active') throw new UnauthorizedError('Account is inactive');
    if (user.tokenVersion !== decoded.tokenVersion) {
      throw new UnauthorizedError('Token has been revoked. Please log in again.');
    }

    const payload: AccessTokenPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      instituteId: user.instituteId,
      firstName: user.firstName,
      lastName: user.lastName,
      ...(user.mustResetPassword ? { mustResetPassword: true } : {}),
    };

    return {
      accessToken: tokenService.generateAccessToken(payload),
      refreshToken: tokenService.generateRefreshToken({ ...payload, tokenVersion: user.tokenVersion, sessionId: decoded.sessionId }),
    };
  },

  async logout(userId: string): Promise<void> {
    await userRepository.incrementTokenVersion(userId);
    logger.info('Logout', { userId });
  },

  async me(userId: string): Promise<AccessTokenPayload & { lastLoginAt?: Date }> {
    const user = await userRepository.findByIdForAuth(userId);
    if (!user) throw new UnauthorizedError('User not found');
    return {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      instituteId: user.instituteId,
      firstName: user.firstName,
      lastName: user.lastName,
      ...(user.mustResetPassword ? { mustResetPassword: true } : {}),
      lastLoginAt: user.lastLoginAt,
    };
  },

  /** Self-service — the signed-in user renaming their own account (first/last name only). */
  async updateMe(userId: string, instituteId: string, rawInput: unknown): Promise<AccessTokenPayload & { lastLoginAt?: Date }> {
    const data = updateMeSchema.parse(rawInput);
    const updated = await userRepository.update(userId, instituteId, data);
    if (!updated) throw new UnauthorizedError('User not found');

    logger.info('Profile updated', { userId, fields: Object.keys(data) });
    return this.me(userId);
  },

  async changePassword(userId: string, rawInput: unknown): Promise<void> {
    const { currentPassword, newPassword } = changePasswordSchema.parse(rawInput);

    const user = await userRepository.findByIdForAuth(userId);
    if (!user) throw new UnauthorizedError('User not found');

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) throw new ValidationError('Current password is incorrect');

    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await userRepository.updatePassword(userId, newHash);

    logger.info('Password changed', { userId });
  },
};
