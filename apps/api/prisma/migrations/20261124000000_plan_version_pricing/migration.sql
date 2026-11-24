ALTER TYPE "public"."NotificationType" ADD VALUE 'PRICE_CHANGE_SCHEDULED';
ALTER TYPE "public"."NotificationType" ADD VALUE 'PRICE_CHANGE_REMINDER';

ALTER TABLE "public"."plan_versions"
  ADD COLUMN "code" VARCHAR(40),
  ADD COLUMN "superseded_at" TIMESTAMPTZ(3),
  ADD COLUMN "honored_until" DATE;

UPDATE "public"."plan_versions" v
SET "code" = upper(p."code") || '-V' || v."version"
FROM "public"."plans" p
WHERE p."id" = v."plan_id";

UPDATE "public"."plan_versions" v
SET "superseded_at" = n."created_at",
    "honored_until" = (n."created_at" AT TIME ZONE 'America/La_Paz')::date
FROM "public"."plan_versions" n
WHERE n."plan_id" = v."plan_id" AND n."version" = v."version" + 1;

ALTER TABLE "public"."plan_versions" ALTER COLUMN "code" SET NOT NULL;
CREATE UNIQUE INDEX "plan_versions_code_key" ON "public"."plan_versions"("code");

ALTER TABLE "public"."platform_settings" ADD COLUMN "price_notice_days" INTEGER NOT NULL DEFAULT 30;
