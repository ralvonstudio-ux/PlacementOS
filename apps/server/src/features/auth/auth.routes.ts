import { Router } from 'express';
import { authController } from './auth.controller';
import { authenticate } from '../../middlewares/authenticate';
import { authLimiter, authAccountLimiter, refreshLimiter } from '../../middlewares/rateLimiter';

const router = Router();

// Public — rate limited. There is deliberately no self-service sign-up and no seed endpoint:
// accounts are created by an admin/TPO (POST /users, bulk student logins) and the first admin by
// `npm run create-admin`.
router.post('/login', authLimiter, authAccountLimiter, authController.login);
router.post('/refresh', refreshLimiter, authController.refresh);
// Forgot password — the per-account limiter keys on `identifier`, capping codes and guesses per account.
router.post('/forgot-password', authLimiter, authAccountLimiter, authController.forgotPassword);
router.post('/reset-password', authLimiter, authAccountLimiter, authController.resetPassword);

// Protected
router.get('/me', authenticate, authController.me);
router.patch('/me', authenticate, authController.updateMe);
router.post('/logout', authenticate, authController.logout);
router.post('/change-password', authenticate, authController.changePassword);

export default router;
