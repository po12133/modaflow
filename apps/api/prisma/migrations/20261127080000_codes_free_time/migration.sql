CREATE TYPE "CodeType" AS ENUM ('DISCOUNT', 'FREE_DAYS', 'FREE_PLAN');
CREATE TYPE "RedemptionStatus" AS ENUM ('PENDING', 'APPLIED', 'REJECTED');
ALTER TYPE "PeriodKind" ADD VALUE 'GIFT';
ALTER TYPE "SubscriptionAction" ADD VALUE 'CODE_REDEEMED';
ALTER TYPE "NotificationType" ADD VALUE 'CODE_APPLIED';

ALTER TABLE "discount_codes" DROP CONSTRAINT "discount_codes_values_valid";
ALTER TABLE "discount_codes"
  ADD COLUMN "type" "CodeType" NOT NULL DEFAULT 'DISCOUNT',
  ADD COLUMN "plan_ids" UUID[] NOT NULL DEFAULT '{}',
  ADD COLUMN "gift_plan_id" UUID,
  ADD COLUMN "gift_days" INTEGER,
  ADD COLUMN "gift_months" INTEGER,
  ALTER COLUMN "kind" DROP NOT NULL,
  ALTER COLUMN "value" DROP NOT NULL;
UPDATE "discount_codes" SET "plan_ids" = ARRAY["plan_id"] WHERE "plan_id" IS NOT NULL;
ALTER TABLE "discount_codes" DROP COLUMN "plan_id";
ALTER TABLE "discount_codes" ADD CONSTRAINT "discount_codes_gift_plan_id_fkey" FOREIGN KEY ("gift_plan_id") REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "discount_codes" ADD CONSTRAINT "discount_codes_values_valid" CHECK (
  "code" ~ '^[A-Z0-9_-]{3,30}$'
  AND ("max_payments" IS NULL OR "max_payments" >= 1) AND ("max_redemptions" IS NULL OR "max_redemptions" >= 1)
  AND ("starts_on" IS NULL OR "ends_on" IS NULL OR "ends_on" >= "starts_on")
  AND CASE "type"
    WHEN 'DISCOUNT' THEN "kind" IS NOT NULL AND "value" > 0 AND ("kind" <> 'PERCENT' OR "value" <= 99)
      AND "gift_plan_id" IS NULL AND "gift_days" IS NULL AND "gift_months" IS NULL
    WHEN 'FREE_DAYS' THEN "kind" IS NULL AND "value" IS NULL AND "gift_plan_id" IS NULL
      AND "gift_days" BETWEEN 1 AND 365 AND "gift_months" IS NULL AND "max_payments" IS NULL
    ELSE "kind" IS NULL AND "value" IS NULL AND "gift_plan_id" IS NOT NULL AND "max_payments" IS NULL
      AND (("gift_days" BETWEEN 1 AND 365 AND "gift_months" IS NULL) OR ("gift_months" BETWEEN 1 AND 12 AND "gift_days" IS NULL))
  END
);

ALTER TABLE "tenant_discounts" ADD COLUMN "plan_ids" UUID[] NOT NULL DEFAULT '{}';
UPDATE "tenant_discounts" SET "plan_ids" = ARRAY["plan_id"] WHERE "plan_id" IS NOT NULL;
ALTER TABLE "tenant_discounts" DROP COLUMN "plan_id";

CREATE TABLE "code_redemptions" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "discount_code_id" UUID NOT NULL,
    "status" "RedemptionStatus" NOT NULL DEFAULT 'PENDING',
    "note" VARCHAR(300),
    "period_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "applied_at" TIMESTAMPTZ(3),

    CONSTRAINT "code_redemptions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "code_redemptions_period_id_key" ON "code_redemptions"("period_id");
CREATE INDEX "code_redemptions_status_created_at_idx" ON "code_redemptions"("status", "created_at");
CREATE UNIQUE INDEX "code_redemptions_tenant_id_discount_code_id_key" ON "code_redemptions"("tenant_id", "discount_code_id");

ALTER TABLE "code_redemptions" ADD CONSTRAINT "code_redemptions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "code_redemptions" ADD CONSTRAINT "code_redemptions_discount_code_id_fkey" FOREIGN KEY ("discount_code_id") REFERENCES "discount_codes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "code_redemptions" ADD CONSTRAINT "code_redemptions_period_id_fkey" FOREIGN KEY ("period_id") REFERENCES "subscription_periods"("id") ON DELETE SET NULL ON UPDATE CASCADE;

REVOKE UPDATE, DELETE, TRUNCATE ON "code_redemptions" FROM "modaflow_app";
GRANT SELECT, INSERT ON "code_redemptions" TO "modaflow_app";
GRANT SELECT, UPDATE ON "code_redemptions" TO "modaflow_admin";
