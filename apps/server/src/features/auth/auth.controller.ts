import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { passwordResetService } from './password-reset.service';
import { sendSuccess, sendCreated } from '../../lib/response';
import { UnauthorizedError } from '../../middlewares/errorHandler';

export const authController = {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ip = req.ip ?? req.socket.remoteAddress;
      const result = await authService.login(req.body, ip);
      sendCreated(res, result, 'Login successful');
    } catch (err) {
      next(err);
    }
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await passwordResetService.requestCode(req.body);
      // Same answer whether or not the account exists — no account discovery through this form.
      sendSuccess(res, null, "If that account exists and has an email on file, we've sent it a 6-digit code.");
    } catch (err) {
      next(err);
    }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await passwordResetService.resetWithCode(req.body);
      sendSuccess(res, null, 'Password updated — you can sign in now');
    } catch (err) {
      next(err);
    }
  },

  async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken, sessionId } = req.body as { refreshToken?: string; sessionId?: string };
      if (!refreshToken || !sessionId) {
        next(new UnauthorizedError('refreshToken and sessionId are required'));
        return;
      }
      const tokens = await authService.refresh(refreshToken, sessionId);
      sendSuccess(res, tokens, 'Tokens refreshed');
    } catch (err) {
      next(err);
    }
  },

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await authService.logout(req.user!.userId);
      sendSuccess(res, null, 'Logged out successfully');
    } catch (err) {
      next(err);
    }
  },

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await authService.me(req.user!.userId);
      sendSuccess(res, user, 'User profile fetched');
    } catch (err) {
      next(err);
    }
  },

  async updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await authService.updateMe(req.user!.userId, req.user!.instituteId, req.body);
      sendSuccess(res, user, 'Profile updated');
    } catch (err) {
      next(err);
    }
  },

  async changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await authService.changePassword(req.user!.userId, req.body);
      sendSuccess(res, null, 'Password changed successfully');
    } catch (err) {
      next(err);
    }
  },
};
