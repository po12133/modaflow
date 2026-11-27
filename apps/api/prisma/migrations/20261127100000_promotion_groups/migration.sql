ALTER TABLE "plan_discounts" ADD COLUMN "group_id" UUID;

UPDATE "plan_discounts" d
SET "group_id" = g."group_id"
FROM (
  SELECT "id", FIRST_VALUE("id") OVER (
           PARTITION BY "label", "kind", "value", "starts_on", "ends_on", "created_by_id", DATE_TRUNC('minute', "created_at")
           ORDER BY "created_at"
         ) AS "group_id"
  FROM "plan_discounts"
) g
WHERE d."id" = g."id";

ALTER TABLE "plan_discounts" ALTER COLUMN "group_id" SET NOT NULL;
CREATE INDEX "plan_discounts_group_id_idx" ON "plan_discounts"("group_id");
