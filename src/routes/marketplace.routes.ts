import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler.utils';
import { MarketplaceController } from '../controllers/marketplace.controller';

const router = Router();
router.get('/', asyncHandler(MarketplaceController.list));
router.get('/:slug', asyncHandler(MarketplaceController.get));
router.use(authenticate as any);
router.post('/', asyncHandler(MarketplaceController.publish));
router.post('/:slug/subscribe', asyncHandler(MarketplaceController.subscribe));
router.post('/:slug/webhooks', asyncHandler(MarketplaceController.registerWebhook));
router.post('/sdk/manifest', asyncHandler(MarketplaceController.manifest));

export default router;