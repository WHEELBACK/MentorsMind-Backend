import { WebhookService, WebhookRecord } from './webhook.service';

export interface WebhookRegistration {
  url: string;
  events: string[];
  description?: string;
}

/** Marketplace-facing facade over the platform webhook delivery system. */
export const WebhookManagerService = {
  register(ownerId: string, registration: WebhookRegistration): Promise<WebhookRecord & { secret_plain: string }> {
    return WebhookService.create(ownerId, registration.url, registration.events, registration.description);
  },
  list(ownerId: string): Promise<WebhookRecord[]> {
    return WebhookService.listByUser(ownerId);
  },
  test(webhookId: string, ownerId: string): Promise<unknown> {
    return WebhookService.sendTest(webhookId, ownerId);
  },
};