ALTER TABLE "discount_codes" ADD COLUMN "commission_percent" SMALLINT, ADD COLUMN "commission_payee" VARCHAR(120);
ALTER TABLE "discount_codes" ADD CONSTRAINT "discount_codes_commission_valid" CHECK (
  ("commission_percent" IS NULL AND "commission_payee" IS NULL)
  OR ("type" = 'DISCOUNT' AND "commission_percent" BETWEEN 1 AND 100 AND length(trim("commission_payee")) >= 2)
);

CREATE TYPE "admin"."CommissionStatus" AS ENUM ('PENDING', 'PAID');

CREATE TABLE "admin"."code_commissions" (
    "id" UUID NOT NULL,
    "discount_code_id" UUID NOT NULL,
    "payment_request_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "payee" VARCHAR(120) NOT NULL,
    "percent" SMALLINT NOT NULL,
    "base_amount" DECIMAL(12,2) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "status" "admin"."CommissionStatus" NOT NULL DEFAULT 'PENDING',
    "expense_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paid_at" TIMESTAMPTZ(3),

    CONSTRAINT "code_commissions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "code_commissions_valid" CHECK ("percent" BETWEEN 1 AND 100 AND "amount" >= 0 AND (("status" = 'PAID') = ("paid_at" IS NOT NULL)))
);

CREATE UNIQUE INDEX "code_commissions_payment_request_id_key" ON "admin"."code_commissions"("payment_request_id");
CREATE INDEX "code_commissions_status_payee_idx" ON "admin"."code_commissions"("status", "payee");
CREATE INDEX "code_commissions_discount_code_id_idx" ON "admin"."code_commissions"("discount_code_id");

ALTER TABLE "admin"."code_commissions" ADD CONSTRAINT "code_commissions_discount_code_id_fkey" FOREIGN KEY ("discount_code_id") REFERENCES "public"."discount_codes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "admin"."code_commissions" ADD CONSTRAINT "code_commissions_payment_request_id_fkey" FOREIGN KEY ("payment_request_id") REFERENCES "public"."plan_change_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "admin"."code_commissions" ADD CONSTRAINT "code_commissions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "admin"."code_commissions" ADD CONSTRAINT "code_commissions_expense_id_fkey" FOREIGN KEY ("expense_id") REFERENCES "admin"."platform_expenses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

GRANT SELECT, INSERT, UPDATE ON "admin"."code_commissions" TO "modaflow_admin";
