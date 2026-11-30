import { Router } from 'express';
import {
  createStore,
  createUser,
  getDashboardStats,
  getUserDetails,
  listStores,
  listUsers,
} from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { adminCreateStoreSchema, adminCreateUserSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', getDashboardStats);
router.get('/users', listUsers);
router.get('/users/:id', getUserDetails);
router.post('/users', validateBody(adminCreateUserSchema), createUser);
router.get('/stores', listStores);
router.post('/stores', validateBody(adminCreateStoreSchema), createStore);

export default router;
