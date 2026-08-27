import crypto from 'crypto';

export interface MobileResponseOptions {
  fields?: string[];
  limit?: number;
  cursor?: string;
}

export interface MobilePage<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

/** Small, transport-agnostic helpers shared by mobile endpoints. */
export const MobileOptimizationService = {
  paginate<T>(items: T[], options: MobileResponseOptions = {}): MobilePage<T> {
    const limit = Math.min(Math.max(options.limit ?? 25, 1), 100);
    const offset = options.cursor ? Number.parseInt(options.cursor, 10) : 0;
    const start = Number.isFinite(offset) && offset >= 0 ? offset : 0;
    const page = items.slice(start, start + limit);
    const nextOffset = start + page.length;

    return {
      items: page,
      nextCursor: nextOffset < items.length ? String(nextOffset) : null,
      hasMore: nextOffset < items.length,
    };
  },

  selectFields<T extends Record<string, unknown>>(value: T, fields?: string[]): Partial<T> {
    if (!fields?.length) return value;
    return fields.reduce((result, field) => {
      if (Object.prototype.hasOwnProperty.call(value, field)) {
        result[field as keyof T] = value[field as keyof T];
      }
      return result;
    }, {} as Partial<T>);
  },

  etag(value: unknown): string {
    return `W/"${crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex')}"`;
  },
};