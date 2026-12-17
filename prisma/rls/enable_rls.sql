-- İşbirik Multi-Tenant PostgreSQL Row Level Security (RLS) Policies
-- Apply after initial Prisma migration.
-- Every tenant-scoped query MUST execute inside a transaction that calls:
--   SELECT set_config('app.current_tenant_id', '<tenant_uuid>', true);

DO $$
DECLARE
  tbl TEXT;
  tenant_tables TEXT[] := ARRAY[
    'tenant_config_versions',
    'customers',
    'catalog_items',
    'recipe_items',
    'quotes',
    'quote_lines',
    'work_orders',
    'work_order_items',
    'inventory_movements',
    'financial_entries',
    'public_tracking_links',
    'audit_logs',
    'ai_usage_logs'
  ];
BEGIN
  FOREACH tbl IN ARRAY tenant_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I
         USING (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), '''')::uuid)
         WITH CHECK (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), '''')::uuid);',
      tbl
    );
  END LOOP;
END $$;

-- Non-negative stock constraint at the database level
ALTER TABLE catalog_items
  DROP CONSTRAINT IF EXISTS catalog_items_stock_non_negative;

ALTER TABLE catalog_items
  ADD CONSTRAINT catalog_items_stock_non_negative CHECK (stock_qty >= 0);

-- Positive financial amount constraint
ALTER TABLE financial_entries
  DROP CONSTRAINT IF EXISTS financial_entries_amount_positive;

ALTER TABLE financial_entries
  ADD CONSTRAINT financial_entries_amount_positive CHECK (amount > 0);
