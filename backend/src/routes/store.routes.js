import { Router } from 'express';
import { listStoresForUser, submitOrUpdateRating } from '../controllers/store.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { ratingSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', listStoresForUser);
router.post('/:storeId/rating', authorize('USER'), validateBody(ratingSchema), submitOrUpdateRating);
router.put('/:storeId/rating', authorize('USER'), validateBody(ratingSchema), submitOrUpdateRating);

export default router;
