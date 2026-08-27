import { Request, Response } from 'express';
import { IntegrationMarketplaceService } from '../services/integration-marketplace.service';
import { IntegrationSdkService } from '../services/integration-sdk.service';
import { WebhookManagerService } from '../services/webhook-manager.service';
import { ResponseUtil } from '../utils/response.utils';

const ownerId = (req: Request): string => (req as any).user?.userId ?? (req as any).user?.id;

export const MarketplaceController = {
  async list(_req: Request, res: Response): Promise<Response> { return ResponseUtil.success(res, { integrations: await IntegrationMarketplaceService.list() }); },
  async get(req: Request, res: Response): Promise<Response> {
    const integration = await IntegrationMarketplaceService.get(req.params.slug as string);
    return integration ? ResponseUtil.success(res, { integration }) : ResponseUtil.notFound(res, 'Integration not found');
  },
  async publish(req: Request, res: Response): Promise<Response> {
    const integration = await IntegrationMarketplaceService.publish(ownerId(req), req.body);
    return ResponseUtil.created(res, { integration }, 'Integration published');
  },
  async subscribe(req: Request, res: Response): Promise<Response> {
    await IntegrationMarketplaceService.subscribe(ownerId(req), req.params.slug as string);
    return ResponseUtil.success(res, { subscribed: true });
  },
  async manifest(req: Request, res: Response): Promise<Response> { return ResponseUtil.success(res, IntegrationSdkService.manifest(req.body)); },
  async registerWebhook(req: Request, res: Response): Promise<Response> {
    const webhook = await WebhookManagerService.register(ownerId(req), req.body);
    return ResponseUtil.created(res, { webhook: { id: webhook.id, secret: webhook.secret_plain, url: webhook.url } });
  },
};