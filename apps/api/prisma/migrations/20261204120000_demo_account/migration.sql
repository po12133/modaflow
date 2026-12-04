ALTER TYPE "UsagePeriod" ADD VALUE 'DAILY';

CREATE TYPE "DemoMode" AS ENUM ('PREPARING', 'LIVE');

ALTER TABLE "tenants" ADD COLUMN "demo_mode" "DemoMode";

CREATE INDEX "tenants_demo_mode_idx" ON "tenants"("demo_mode");

CREATE TABLE "admin"."demo_snapshots" (
    "tenant_id" UUID NOT NULL,
    "data" JSONB NOT NULL,
    "image_keys" TEXT[],
    "saved_by_id" UUID,
    "saved_by_email" VARCHAR(254) NOT NULL DEFAULT '',
    "saved_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "restored_at" TIMESTAMPTZ(3),
    CONSTRAINT "demo_snapshots_pkey" PRIMARY KEY ("tenant_id")
);

GRANT SELECT, INSERT, UPDATE, DELETE ON "admin"."demo_snapshots" TO "modaflow_admin";
GRANT UPDATE ("demo_mode", "updated_at") ON "tenants" TO "modaflow_admin";

-- The admin role only reads shop data. These two functions are the single, audited way it can
-- copy or rewrite a shop, and they refuse any shop that is not marked as demo.
CREATE OR REPLACE FUNCTION public.demo_snapshot(p_tenant uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  result jsonb;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM tenants WHERE id = p_tenant AND demo_mode IS NOT NULL) THEN
    RAISE EXCEPTION 'DEMO_TENANT_REQUIRED';
  END IF;
  SELECT jsonb_build_object(
    'tenant', (SELECT jsonb_build_object('product_seq', product_seq, 'sale_seq', sale_seq) FROM tenants WHERE id = p_tenant),
    'stores', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM stores t WHERE tenant_id = p_tenant),
    'catalog_settings', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM catalog_settings t WHERE tenant_id = p_tenant),
    'tags', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM tags t WHERE tenant_id = p_tenant),
    'ai_analyses', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM ai_analyses t WHERE tenant_id = p_tenant),
    'products', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM products t WHERE tenant_id = p_tenant),
    'product_tags', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM product_tags t
                     WHERE product_id IN (SELECT id FROM products WHERE tenant_id = p_tenant)),
    'product_variants', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM product_variants t WHERE tenant_id = p_tenant),
    'product_images', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM product_images t WHERE tenant_id = p_tenant),
    'sales', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM sales t WHERE tenant_id = p_tenant),
    'sale_items', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM sale_items t WHERE tenant_id = p_tenant),
    'sale_cancellations', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM sale_cancellations t WHERE tenant_id = p_tenant),
    'inventory_movements', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM inventory_movements t WHERE tenant_id = p_tenant)
  ) INTO result;
  RETURN result;
END
$$;

CREATE OR REPLACE FUNCTION public.demo_restore(p_tenant uuid, snap jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM tenants WHERE id = p_tenant AND demo_mode IS NOT NULL) THEN
    RAISE EXCEPTION 'DEMO_TENANT_REQUIRED';
  END IF;

  DELETE FROM catalog_order_request_items WHERE tenant_id = p_tenant;
  DELETE FROM catalog_order_requests WHERE tenant_id = p_tenant;
  DELETE FROM catalog_events WHERE tenant_id = p_tenant;
  DELETE FROM inventory_movements WHERE tenant_id = p_tenant;
  DELETE FROM sale_cancellations WHERE tenant_id = p_tenant;
  DELETE FROM sale_items WHERE tenant_id = p_tenant;
  DELETE FROM sales WHERE tenant_id = p_tenant;
  DELETE FROM product_tags WHERE product_id IN (SELECT id FROM products WHERE tenant_id = p_tenant);
  DELETE FROM product_images WHERE tenant_id = p_tenant;
  DELETE FROM product_variants WHERE tenant_id = p_tenant;
  DELETE FROM products WHERE tenant_id = p_tenant;
  DELETE FROM tags WHERE tenant_id = p_tenant;
  DELETE FROM ai_analyses WHERE tenant_id = p_tenant;
  DELETE FROM catalog_settings WHERE tenant_id = p_tenant;
  DELETE FROM stores WHERE tenant_id = p_tenant;
  DELETE FROM subscription_usages WHERE tenant_id = p_tenant;
  DELETE FROM notifications WHERE tenant_id = p_tenant;

  INSERT INTO stores SELECT * FROM jsonb_populate_recordset(NULL::stores, snap->'stores') WHERE tenant_id = p_tenant;
  INSERT INTO catalog_settings SELECT * FROM jsonb_populate_recordset(NULL::catalog_settings, snap->'catalog_settings') WHERE tenant_id = p_tenant;
  INSERT INTO tags SELECT * FROM jsonb_populate_recordset(NULL::tags, snap->'tags') WHERE tenant_id = p_tenant;
  INSERT INTO ai_analyses SELECT * FROM jsonb_populate_recordset(NULL::ai_analyses, snap->'ai_analyses') WHERE tenant_id = p_tenant;
  INSERT INTO products SELECT * FROM jsonb_populate_recordset(NULL::products, snap->'products') WHERE tenant_id = p_tenant;
  INSERT INTO product_tags SELECT * FROM jsonb_populate_recordset(NULL::product_tags, snap->'product_tags')
    WHERE product_id IN (SELECT id FROM products WHERE tenant_id = p_tenant);
  INSERT INTO product_variants SELECT * FROM jsonb_populate_recordset(NULL::product_variants, snap->'product_variants') WHERE tenant_id = p_tenant;
  INSERT INTO product_images SELECT * FROM jsonb_populate_recordset(NULL::product_images, snap->'product_images') WHERE tenant_id = p_tenant;
  INSERT INTO sales SELECT * FROM jsonb_populate_recordset(NULL::sales, snap->'sales') WHERE tenant_id = p_tenant;
  INSERT INTO sale_items SELECT * FROM jsonb_populate_recordset(NULL::sale_items, snap->'sale_items') WHERE tenant_id = p_tenant;
  INSERT INTO sale_cancellations SELECT * FROM jsonb_populate_recordset(NULL::sale_cancellations, snap->'sale_cancellations') WHERE tenant_id = p_tenant;
  INSERT INTO inventory_movements SELECT * FROM jsonb_populate_recordset(NULL::inventory_movements, snap->'inventory_movements') WHERE tenant_id = p_tenant;

  UPDATE tenants
     SET product_seq = coalesce((snap->'tenant'->>'product_seq')::int, product_seq),
         sale_seq = coalesce((snap->'tenant'->>'sale_seq')::int, sale_seq),
         updated_at = now()
   WHERE id = p_tenant;
END
$$;

REVOKE ALL ON FUNCTION public.demo_snapshot(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.demo_restore(uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.demo_snapshot(uuid) TO "modaflow_admin";
GRANT EXECUTE ON FUNCTION public.demo_restore(uuid, jsonb) TO "modaflow_admin";
