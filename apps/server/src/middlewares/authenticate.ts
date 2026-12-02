import { Request, Response, NextFunction } from 'express';
import { tokenService } from '../features/auth/token.service';
import { AppError, UnauthorizedError } from './errorHandler';
import { attachRequestUser } from './requestContext';

/** What a user holding a temporary password may still call: see who they are, set a new password, sign out. */
const ALLOWED_WHILE_PASSWORD_RESET_PENDING = ['/auth/me', '/auth/change-password', '/auth/logout'];

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(new UnauthorizedError('Authorization header missing'));
    return;
  }

  const token = header.slice(7);
  try {
    const payload = tokenService.verifyAccessToken(token);
    req.user = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      instituteId: payload.instituteId,
      firstName: payload.firstName,
      lastName: payload.lastName,
    };
    if (payload.mustResetPassword) {
      const path = req.originalUrl.split('?')[0].replace(/\/+$/, '');
      if (!ALLOWED_WHILE_PASSWORD_RESET_PENDING.some((allowed) => path.endsWith(allowed))) {
        next(new AppError('Set a new password before continuing', 403, 'PASSWORD_RESET_REQUIRED'));
        return;
      }
    }
    attachRequestUser({ userId: payload.userId, instituteId: payload.instituteId, role: payload.role });
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired access token'));
  }
};
