BEGIN;

CREATE TEMP TABLE "global_categories" ON COMMIT DROP AS
SELECT gen_random_uuid() AS "id",
       "normalized_name",
       (array_agg("name" ORDER BY "created_at"))[1] AS "name",
       min("sort_order") AS "sort_order"
FROM "categories"
GROUP BY "normalized_name";

INSERT INTO "global_categories" ("id", "normalized_name", "name", "sort_order")
SELECT gen_random_uuid(), d."normalized_name", d."name", d."sort_order"
FROM (VALUES
  ('blusas', 'Blusas', 0), ('camisas', 'Camisas', 1), ('pantalones', 'Pantalones', 2), ('vestidos', 'Vestidos', 3),
  ('faldas', 'Faldas', 4), ('chaquetas', 'Chaquetas', 5), ('poleras', 'Poleras', 6), ('shorts', 'Shorts', 7),
  ('accesorios', 'Accesorios', 8), ('otros', 'Otros', 999)
) AS d("normalized_name", "name", "sort_order")
WHERE NOT EXISTS (SELECT 1 FROM "global_categories" g WHERE g."normalized_name" = d."normalized_name");

CREATE TEMP TABLE "category_id_map" ON COMMIT DROP AS
SELECT c."id" AS "old_id", g."id" AS "new_id"
FROM "categories" c
JOIN "global_categories" g ON g."normalized_name" = c."normalized_name";

ALTER TABLE "categories" DROP CONSTRAINT "categories_tenant_id_fkey";
DROP INDEX "categories_tenant_id_normalized_name_key";
ALTER TABLE "categories" ALTER COLUMN "tenant_id" DROP NOT NULL;
ALTER TABLE "categories" ADD COLUMN "is_active" BOOLEAN NOT NULL DEFAULT true;

INSERT INTO "categories" ("id", "tenant_id", "name", "normalized_name", "sort_order", "created_at", "updated_at")
SELECT "id", NULL, "name", "normalized_name", "sort_order", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "global_categories";

UPDATE "products" p SET "category_id" = m."new_id" FROM "category_id_map" m WHERE p."category_id" = m."old_id";
UPDATE "sale_items" s SET "category_id" = m."new_id" FROM "category_id_map" m WHERE s."category_id" = m."old_id";

DELETE FROM "categories" WHERE "tenant_id" IS NOT NULL;
ALTER TABLE "categories" DROP COLUMN "tenant_id";

CREATE UNIQUE INDEX "categories_normalized_name_key" ON "categories"("normalized_name");
CREATE INDEX "categories_is_active_sort_order_idx" ON "categories"("is_active", "sort_order");

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON "categories" FROM "modaflow_app";
GRANT SELECT ON "categories" TO "modaflow_app";
GRANT SELECT, INSERT, UPDATE ON "categories" TO "modaflow_admin";

COMMIT;
