ALTER TABLE "public"."plan_versions" ADD COLUMN "payment_qr_key" VARCHAR(300);
ALTER TABLE "public"."plan_versions" ADD COLUMN "payment_qr_expires_on" DATE;

UPDATE "public"."plan_versions" AS v
SET "payment_qr_key" = p."payment_qr_key", "payment_qr_expires_on" = p."payment_qr_expires_on"
FROM "public"."plans" AS p
WHERE v."plan_id" = p."id"
  AND p."payment_qr_key" IS NOT NULL
  AND v."version" = (SELECT MAX(l."version") FROM "public"."plan_versions" AS l WHERE l."plan_id" = p."id");

ALTER TABLE "public"."plans" DROP COLUMN "payment_qr_key";
ALTER TABLE "public"."plans" DROP COLUMN "payment_qr_expires_on";
