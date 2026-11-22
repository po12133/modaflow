CREATE TYPE "admin"."ExpenseBilling" AS ENUM ('ONE_TIME', 'PREPAID', 'RECURRING');

ALTER TABLE "admin"."platform_expenses"
  DROP CONSTRAINT "platform_expenses_service_period_valid",
  ADD COLUMN "billing" "admin"."ExpenseBilling" NOT NULL DEFAULT 'ONE_TIME',
  ADD COLUMN "reminder_closed_at" TIMESTAMPTZ(3);

ALTER TABLE "admin"."platform_expenses" RENAME COLUMN "service_to" TO "due_on";

UPDATE "admin"."platform_expenses" SET "billing" = 'PREPAID' WHERE "due_on" IS NOT NULL;

ALTER TABLE "admin"."platform_expenses"
  ADD CONSTRAINT "platform_expenses_billing_dates_valid" CHECK (
    ("billing" = 'ONE_TIME' AND "service_from" IS NULL AND "due_on" IS NULL AND "reminder_closed_at" IS NULL)
    OR ("billing" = 'PREPAID' AND "service_from" IS NOT NULL AND "due_on" IS NOT NULL AND "due_on" >= "service_from")
    OR ("billing" = 'RECURRING' AND "service_from" IS NULL AND "due_on" IS NOT NULL)
  );

CREATE INDEX "platform_expenses_due_on_idx" ON "admin"."platform_expenses"("due_on");
