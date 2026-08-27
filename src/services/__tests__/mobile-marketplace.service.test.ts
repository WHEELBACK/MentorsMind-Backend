import { describe, expect, it } from './test-harness';
import { MobileOptimizationService } from '../mobile-optimization.service';
import { IntegrationSdkService } from '../integration-sdk.service';

describe('MobileOptimizationService', () => {
  it('returns a bounded page and continuation cursor', () => {
    const result = MobileOptimizationService.paginate(['a', 'b', 'c'], { limit: 2 });
    expect(result.items.length).toBe(2);
    expect(result.nextCursor).toBe('2');
    expect(result.hasMore).toBeTruthy();
  });

  it('clamps oversized page sizes and handles invalid cursors', () => {
    const result = MobileOptimizationService.paginate(Array.from({ length: 101 }, (_, i) => i), {
      limit: 1000,
      cursor: 'invalid',
    });
    expect(result.items.length).toBe(100);
    expect(result.nextCursor).toBe('100');
  });

  it('projects requested fields and creates stable ETags', () => {
    const value = { id: 'one', name: 'First', secret: 'hidden' };
    expect(JSON.stringify(MobileOptimizationService.selectFields(value, ['id', 'name']))).toBe('{"id":"one","name":"First"}');
    expect(MobileOptimizationService.etag(value)).toBe(MobileOptimizationService.etag(value));
  });
});

describe('IntegrationSdkService', () => {
  it('creates a manifest with the standard authentication metadata', () => {
    const manifest = IntegrationSdkService.manifest({
      slug: 'calendar',
      name: 'Calendar',
      version: '1.0.0',
      events: ['booking.created'],
      actions: ['booking.create'],
    });
    expect(manifest.schemaVersion).toBe('1.0');
    expect(manifest.webhookSignature).toBe('sha256');
  });

  it('accepts valid signatures and rejects tampered payloads', () => {
    const secret = 'test-secret';
    const payload = '{"event":"booking.created"}';
    const signature = require('crypto').createHmac('sha256', secret).update(payload).digest('hex');
    expect(IntegrationSdkService.verifySignature(payload, signature, secret)).toBeTruthy();
    expect(IntegrationSdkService.verifySignature(`${payload}x`, signature, secret)).toBeFalsy();
  });
});