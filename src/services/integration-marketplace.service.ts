import pool from '../config/database';

export interface MarketplaceIntegration {
  slug: string;
  name: string;
  description?: string;
  version: string;
  manifest: Record<string, unknown>;
  monthlyPriceCents: number;
}

export const IntegrationMarketplaceService = {
  async publish(ownerId: string, integration: MarketplaceIntegration): Promise<MarketplaceIntegration> {
    const { rows } = await pool.query(
      `INSERT INTO marketplace_integrations (owner_id, slug, name, description, version, manifest, monthly_price_cents)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING slug, name, description, version, manifest, monthly_price_cents AS "monthlyPriceCents"`,
      [ownerId, integration.slug, integration.name, integration.description ?? null, integration.version, integration.manifest, integration.monthlyPriceCents],
    );
    return rows[0];
  },
  async list(): Promise<MarketplaceIntegration[]> {
    const { rows } = await pool.query(`SELECT slug, name, description, version, manifest, monthly_price_cents AS "monthlyPriceCents" FROM marketplace_integrations WHERE status = 'published' ORDER BY name`);
    return rows;
  },
  async get(slug: string): Promise<MarketplaceIntegration | null> {
    const { rows } = await pool.query(`SELECT slug, name, description, version, manifest, monthly_price_cents AS "monthlyPriceCents" FROM marketplace_integrations WHERE slug = $1 AND status = 'published'`, [slug]);
    return rows[0] ?? null;
  },
  async subscribe(userId: string, slug: string): Promise<void> {
    await pool.query(`INSERT INTO marketplace_subscriptions (user_id, integration_slug) VALUES ($1, $2) ON CONFLICT (user_id, integration_slug) DO UPDATE SET status = 'active', updated_at = NOW()`, [userId, slug]);
  },
};