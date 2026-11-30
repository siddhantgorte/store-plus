import { Router } from 'express';
import { getMe, login, signup, updatePassword } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { loginSchema, signupSchema, updatePasswordSchema } from '../validators/schemas.js';

const router = Router();

router.post('/signup', validateBody(signupSchema), signup);
router.post('/login', validateBody(loginSchema), login);
router.get('/me', authenticate, getMe);
router.patch('/password', authenticate, validateBody(updatePasswordSchema), updatePassword);

export default router;
