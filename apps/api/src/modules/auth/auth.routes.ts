import { Router } from 'express';
import { validateBody } from '../../middleware/validate.js';
import { authenticate } from '../../middleware/authenticate.js';
import { LoginSchema, ForgotPasswordSchema, ResetPasswordSchema, FirstLoginSchema, TotpSetupVerifySchema } from '../../../../../packages/shared/src/schemas/auth.ts';
import * as ctrl from './auth.controller.js';

const router = Router();

router.post('/login',          validateBody(LoginSchema),          ctrl.login);
router.post('/refresh',                                            ctrl.refresh);
router.post('/logout',         authenticate,                       ctrl.logout);
router.post('/logout-all',     authenticate,                       ctrl.logoutAll);
router.get( '/me',             authenticate,                       ctrl.me);
router.post('/forgot',         validateBody(ForgotPasswordSchema), ctrl.forgotPassword);
router.post('/reset',          validateBody(ResetPasswordSchema),  ctrl.resetPassword);
router.post('/first-login',    authenticate, validateBody(FirstLoginSchema), ctrl.changeFirstPassword);
router.post('/2fa/setup',      authenticate,                       ctrl.setupTotp);
router.post('/2fa/verify',     authenticate, validateBody(TotpSetupVerifySchema), ctrl.verifyTotp);

export default router;
