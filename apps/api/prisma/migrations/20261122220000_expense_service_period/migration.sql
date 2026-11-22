ALTER TABLE "admin"."platform_expenses"
  ADD COLUMN "service_from" DATE,
  ADD COLUMN "service_to" DATE,
  ADD CONSTRAINT "platform_expenses_service_period_valid" CHECK (
    ("service_from" IS NULL AND "service_to" IS NULL)
    OR ("service_from" IS NOT NULL AND "service_to" IS NOT NULL AND "service_to" >= "service_from")
  );
