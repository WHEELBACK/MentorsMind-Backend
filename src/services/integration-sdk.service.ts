import crypto from 'crypto';

export interface IntegrationDefinition {
  slug: string;
  name: string;
  version: string;
  events: string[];
  actions: string[];
}

export const IntegrationSdkService = {
  signingSecret(): string {
    return crypto.randomBytes(32).toString('hex');
  },
  verifySignature(payload: string, signature: string, secret: string): boolean {
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    return signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  },
  manifest(definition: IntegrationDefinition): Record<string, unknown> {
    return { schemaVersion: '1.0', ...definition, authentication: ['api_key', 'oauth2'], webhookSignature: 'sha256' };
  },
};