import { Request, Response } from 'express';
import { OfflineSyncService } from '../../services/offline-sync.service';
import { OfflineCacheService } from '../../services/offline-cache.service';
import { PushTokensModel } from '../../models/push-tokens.model';
import { PushService } from '../../services/push.service';
import { MobileOptimizationService } from '../../services/mobile-optimization.service';
import { ResponseUtil } from '../../utils/response.utils';

function userId(req: Request): string {
  return (req as any).user?.userId ?? (req as any).user?.id;
}

export const MobileController = {
  async bootstrap(req: Request, res: Response): Promise<Response> {
    const snapshot = await OfflineCacheService.buildSnapshot(userId(req));
    const data = { ...snapshot, etag: MobileOptimizationService.etag(snapshot) };
    return ResponseUtil.success(res, data);
  },

  async sync(req: Request, res: Response): Promise<Response> {
    const result = await OfflineSyncService.sync({ ...req.body, userId: userId(req) });
    return ResponseUtil.success(res, result);
  },

  async changes(req: Request, res: Response): Promise<Response> {
    const cursor = Number.parseInt(String(req.query.cursor ?? '0'), 10);
    if (!Number.isInteger(cursor) || cursor < 0) return ResponseUtil.error(res, 'cursor must be a non-negative integer', 400);
    const result = await OfflineSyncService.getChangesSince(userId(req), cursor);
    return ResponseUtil.success(res, result);
  },

  async registerDevice(req: Request, res: Response): Promise<Response> {
    const { token, deviceType, deviceId } = req.body;
    if (typeof token !== 'string' || token.length === 0) return ResponseUtil.error(res, 'token is required', 400);
    const record = await PushTokensModel.upsert({ user_id: userId(req), token, device_type: deviceType, device_id: deviceId });
    if (!record) return ResponseUtil.error(res, 'Failed to register device', 500);
    return ResponseUtil.created(res, { deviceId: record.id });
  },

  async testPush(req: Request, res: Response): Promise<Response> {
    const result = await PushService.sendTestNotification(userId(req));
    return result.success ? ResponseUtil.success(res, result) : ResponseUtil.error(res, result.errors.join(', '), 503);
  },
};