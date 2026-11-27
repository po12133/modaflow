ALTER TABLE "plans" RENAME COLUMN "advanced_management" TO "catalog_analytics";
ALTER TABLE "plan_versions" RENAME COLUMN "advanced_management" TO "catalog_analytics";

CREATE TYPE "CatalogEventType" AS ENUM ('PAGE_VIEW', 'PRODUCT_VIEW', 'ADD_TO_CART', 'WHATSAPP_CLICK');

CREATE TABLE "catalog_events" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "type" "CatalogEventType" NOT NULL,
    "product_id" UUID,
    "visitor_id" VARCHAR(40) NOT NULL,
    "source" VARCHAR(20) NOT NULL,
    "device" VARCHAR(10) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "catalog_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "catalog_events_tenant_id_created_at_idx" ON "catalog_events"("tenant_id", "created_at");
CREATE INDEX "catalog_events_tenant_id_product_id_created_at_idx" ON "catalog_events"("tenant_id", "product_id", "created_at");
CREATE INDEX "catalog_events_created_at_idx" ON "catalog_events"("created_at");

ALTER TABLE "catalog_events" ADD CONSTRAINT "catalog_events_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "catalog_events" ADD CONSTRAINT "catalog_events_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

REVOKE UPDATE, DELETE, TRUNCATE ON "catalog_events" FROM "modaflow_app";
GRANT SELECT, INSERT ON "catalog_events" TO "modaflow_app";
GRANT SELECT, DELETE ON "catalog_events" TO "modaflow_admin";
