CREATE TYPE "admin"."ExpenseStatus" AS ENUM ('PAID', 'PENDING');

ALTER TABLE "admin"."platform_expenses"
  DROP CONSTRAINT "platform_expenses_billing_dates_valid",
  DROP CONSTRAINT "platform_expenses_amount_positive",
  DROP CONSTRAINT "platform_expenses_rate_matches_currency",
  ADD COLUMN "status" "admin"."ExpenseStatus" NOT NULL DEFAULT 'PAID',
  ADD COLUMN "repeat_months" SMALLINT,
  ADD COLUMN "service_to" DATE,
  ADD COLUMN "estimated_amount" DECIMAL(12,2),
  ALTER COLUMN "spent_on" DROP NOT NULL,
  ALTER COLUMN "amount" DROP NOT NULL,
  ALTER COLUMN "amount_bob" DROP NOT NULL,
  ALTER COLUMN "billing" DROP DEFAULT;

UPDATE "admin"."platform_expenses" SET "service_to" = "due_on", "due_on" = NULL WHERE "billing" = 'PREPAID';
UPDATE "admin"."platform_expenses" SET "service_from" = "spent_on", "service_to" = GREATEST("due_on", "spent_on"), "due_on" = NULL, "repeat_months" = 1 WHERE "billing" = 'RECURRING';

ALTER TYPE "admin"."ExpenseBilling" RENAME TO "ExpenseBilling_old";
CREATE TYPE "admin"."ExpenseBilling" AS ENUM ('ONE_TIME', 'PREPAID', 'POSTPAID');
ALTER TABLE "admin"."platform_expenses"
  ALTER COLUMN "billing" TYPE "admin"."ExpenseBilling"
  USING (CASE "billing"::text WHEN 'RECURRING' THEN 'PREPAID' ELSE "billing"::text END)::"admin"."ExpenseBilling",
  ALTER COLUMN "billing" SET DEFAULT 'ONE_TIME';
DROP TYPE "admin"."ExpenseBilling_old";

ALTER TABLE "admin"."platform_expenses"
  ADD CONSTRAINT "platform_expenses_repeat_valid" CHECK ("repeat_months" IS NULL OR ("billing" <> 'ONE_TIME' AND "repeat_months" BETWEEN 1 AND 24)),
  ADD CONSTRAINT "platform_expenses_billing_dates_valid" CHECK (
    ("billing" = 'ONE_TIME' AND "service_from" IS NULL AND "service_to" IS NULL AND "due_on" IS NULL AND "reminder_closed_at" IS NULL)
    OR ("billing" = 'PREPAID' AND "service_from" IS NOT NULL AND "service_to" >= "service_from" AND "due_on" IS NULL)
    OR ("billing" = 'POSTPAID' AND "service_from" IS NOT NULL AND "service_to" >= "service_from" AND "due_on" IS NOT NULL)
  ),
  ADD CONSTRAINT "platform_expenses_status_valid" CHECK (
    ("status" = 'PAID' AND "spent_on" IS NOT NULL AND "amount" > 0 AND "amount_bob" > 0
      AND (("currency" = 'BOB' AND "exchange_rate" IS NULL) OR ("currency" = 'USD' AND "exchange_rate" > 0)))
    OR ("status" = 'PENDING' AND "billing" = 'POSTPAID' AND "spent_on" IS NULL AND "amount" IS NULL AND "amount_bob" IS NULL
      AND "exchange_rate" IS NULL AND "receipt_key" IS NULL AND "estimated_amount" > 0)
  ),
  ADD CONSTRAINT "platform_expenses_estimate_positive" CHECK ("estimated_amount" IS NULL OR "estimated_amount" > 0);

CREATE INDEX "platform_expenses_service_to_idx" ON "admin"."platform_expenses"("service_to");
CREATE INDEX "platform_expenses_status_idx" ON "admin"."platform_expenses"("status");

ALTER TABLE "public"."plans" ADD COLUMN "payment_qr_expires_on" DATE;
ALTER TABLE "public"."platform_settings" ADD COLUMN "qr_expires_on" DATE;
