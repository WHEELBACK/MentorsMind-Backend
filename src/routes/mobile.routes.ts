import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { mobileApiMiddleware } from '../middleware/mobile-api.middleware';
import { asyncHandler } from '../utils/asyncHandler.utils';
import { MobileController } from '../controllers/mobile/mobile.controller';

const router = Router();
router.use(authenticate as any, mobileApiMiddleware);
router.get('/bootstrap', asyncHandler(MobileController.bootstrap));
router.post('/sync', asyncHandler(MobileController.sync));
router.get('/changes', asyncHandler(MobileController.changes));
router.post('/devices', asyncHandler(MobileController.registerDevice));
router.post('/devices/test-push', asyncHandler(MobileController.testPush));

export default router;