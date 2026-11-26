-- CreateEnum
CREATE TYPE "DiscountKind" AS ENUM ('PERCENT', 'AMOUNT');

-- CreateEnum
CREATE TYPE "DiscountSource" AS ENUM ('SCHEDULED', 'CODE', 'REFERRAL');

-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'REFERRAL_REWARDED';

-- AlterEnum
ALTER TYPE "SubscriptionAction" ADD VALUE 'REFERRAL_REWARDED';

-- AlterTable
ALTER TABLE "plan_change_requests" ADD COLUMN     "discount_label" VARCHAR(120),
ADD COLUMN     "discount_source" "DiscountSource",
ADD COLUMN     "list_amount" DECIMAL(12,2),
ADD COLUMN     "plan_discount_id" UUID,
ADD COLUMN     "tenant_discount_id" UUID;

-- AlterTable
ALTER TABLE "platform_settings" ADD COLUMN     "referral_discount_kind" "DiscountKind" NOT NULL DEFAULT 'PERCENT',
ADD COLUMN     "referral_discount_value" INTEGER NOT NULL DEFAULT 10,
ADD COLUMN     "referral_enabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "referral_payments" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "referral_reward_days" INTEGER NOT NULL DEFAULT 30;

-- AlterTable
ALTER TABLE "tenants" ADD COLUMN     "referral_code" VARCHAR(12) NOT NULL DEFAULT upper(substr(md5(gen_random_uuid()::text), 1, 8)),
ADD COLUMN     "referred_by_id" UUID;

-- CreateTable
CREATE TABLE "plan_discounts" (
    "id" UUID NOT NULL,
    "plan_version_id" UUID NOT NULL,
    "kind" "DiscountKind" NOT NULL,
    "value" INTEGER NOT NULL,
    "label" VARCHAR(80) NOT NULL,
    "starts_on" DATE NOT NULL,
    "ends_on" DATE NOT NULL,
    "canceled_at" TIMESTAMPTZ(3),
    "created_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plan_discounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "discount_codes" (
    "id" UUID NOT NULL,
    "code" VARCHAR(30) NOT NULL,
    "description" VARCHAR(120),
    "kind" "DiscountKind" NOT NULL,
    "value" INTEGER NOT NULL,
    "plan_id" UUID,
    "max_payments" INTEGER,
    "max_redemptions" INTEGER,
    "starts_on" DATE,
    "ends_on" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "discount_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tenant_discounts" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "source" "DiscountSource" NOT NULL,
    "discount_code_id" UUID,
    "referrer_tenant_id" UUID,
    "kind" "DiscountKind" NOT NULL,
    "value" INTEGER NOT NULL,
    "plan_id" UUID,
    "payments_left" INTEGER,
    "used_payments" INTEGER NOT NULL DEFAULT 0,
    "referrer_rewarded_at" TIMESTAMPTZ(3),
    "referrer_reward_days" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tenant_discounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "plan_discounts_plan_version_id_ends_on_idx" ON "plan_discounts"("plan_version_id", "ends_on");

-- CreateIndex
CREATE UNIQUE INDEX "discount_codes_code_key" ON "discount_codes"("code");

-- CreateIndex
CREATE INDEX "tenant_discounts_referrer_tenant_id_idx" ON "tenant_discounts"("referrer_tenant_id");

-- CreateIndex
CREATE INDEX "tenant_discounts_discount_code_id_idx" ON "tenant_discounts"("discount_code_id");

-- CreateIndex
CREATE UNIQUE INDEX "tenant_discounts_tenant_id_discount_code_id_key" ON "tenant_discounts"("tenant_id", "discount_code_id");

-- CreateIndex
CREATE UNIQUE INDEX "tenants_referral_code_key" ON "tenants"("referral_code");

-- CreateIndex
CREATE INDEX "tenants_referred_by_id_idx" ON "tenants"("referred_by_id");

-- AddForeignKey
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_referred_by_id_fkey" FOREIGN KEY ("referred_by_id") REFERENCES "tenants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_change_requests" ADD CONSTRAINT "plan_change_requests_plan_discount_id_fkey" FOREIGN KEY ("plan_discount_id") REFERENCES "plan_discounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_change_requests" ADD CONSTRAINT "plan_change_requests_tenant_discount_id_fkey" FOREIGN KEY ("tenant_discount_id") REFERENCES "tenant_discounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_discounts" ADD CONSTRAINT "plan_discounts_plan_version_id_fkey" FOREIGN KEY ("plan_version_id") REFERENCES "plan_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_discounts" ADD CONSTRAINT "plan_discounts_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "admin"."staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "discount_codes" ADD CONSTRAINT "discount_codes_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "discount_codes" ADD CONSTRAINT "discount_codes_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "admin"."staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_discounts" ADD CONSTRAINT "tenant_discounts_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_discounts" ADD CONSTRAINT "tenant_discounts_referrer_tenant_id_fkey" FOREIGN KEY ("referrer_tenant_id") REFERENCES "tenants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_discounts" ADD CONSTRAINT "tenant_discounts_discount_code_id_fkey" FOREIGN KEY ("discount_code_id") REFERENCES "discount_codes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tenant_discounts" ADD CONSTRAINT "tenant_discounts_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE "plan_discounts" ADD CONSTRAINT "plan_discounts_values_valid" CHECK (
  "ends_on" >= "starts_on" AND "value" > 0 AND ("kind" <> 'PERCENT' OR "value" <= 99)
);
ALTER TABLE "discount_codes" ADD CONSTRAINT "discount_codes_values_valid" CHECK (
  "code" ~ '^[A-Z0-9_-]{3,30}$' AND "value" > 0 AND ("kind" <> 'PERCENT' OR "value" <= 99)
  AND ("max_payments" IS NULL OR "max_payments" >= 1) AND ("max_redemptions" IS NULL OR "max_redemptions" >= 1)
  AND ("starts_on" IS NULL OR "ends_on" IS NULL OR "ends_on" >= "starts_on")
);
ALTER TABLE "tenant_discounts" ADD CONSTRAINT "tenant_discounts_values_valid" CHECK (
  "value" > 0 AND ("kind" <> 'PERCENT' OR "value" <= 99) AND ("payments_left" IS NULL OR "payments_left" >= 0) AND "used_payments" >= 0
  AND "source" <> 'SCHEDULED' AND ("source" <> 'CODE' OR "discount_code_id" IS NOT NULL)
);
ALTER TABLE "platform_settings" ADD CONSTRAINT "platform_settings_referral_valid" CHECK (
  "referral_discount_value" > 0 AND ("referral_discount_kind" <> 'PERCENT' OR "referral_discount_value" <= 99)
  AND "referral_payments" BETWEEN 1 AND 24 AND "referral_reward_days" BETWEEN 0 AND 365
);

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON "plan_discounts", "discount_codes" FROM "modaflow_app";
GRANT SELECT ON "plan_discounts", "discount_codes" TO "modaflow_app";
REVOKE UPDATE, DELETE, TRUNCATE ON "tenant_discounts" FROM "modaflow_app";
GRANT SELECT, INSERT ON "tenant_discounts" TO "modaflow_app";

GRANT SELECT, INSERT, UPDATE ON "plan_discounts", "discount_codes" TO "modaflow_admin";
GRANT SELECT, UPDATE ON "tenant_discounts" TO "modaflow_admin";
