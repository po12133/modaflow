ALTER TABLE "public"."ai_analyses" ADD COLUMN "provider" VARCHAR(20);
CREATE INDEX "ai_analyses_provider_created_at_idx" ON "public"."ai_analyses"("provider", "created_at");

ALTER TABLE "admin"."platform_expenses"
  DROP CONSTRAINT "platform_expenses_billing_dates_valid",
  ADD COLUMN "ai_provider" VARCHAR(20),
  ADD COLUMN "credit_usd" DECIMAL(12,2);

ALTER TABLE "admin"."platform_expenses"
  ADD CONSTRAINT "platform_expenses_billing_dates_valid" CHECK (
    ("billing" = 'ONE_TIME' AND "service_from" IS NULL AND "service_to" IS NULL AND "due_on" IS NULL AND "reminder_closed_at" IS NULL)
    OR ("billing" = 'PREPAID' AND "service_from" IS NOT NULL AND "due_on" IS NULL
      AND ("service_to" >= "service_from" OR ("ai_provider" = 'anthropic' AND "service_to" IS NULL)))
    OR ("billing" = 'POSTPAID' AND "service_from" IS NOT NULL AND "service_to" >= "service_from" AND "due_on" IS NOT NULL)
  ),
  ADD CONSTRAINT "platform_expenses_ai_credit_valid" CHECK (
    ("ai_provider" IS NULL AND "credit_usd" IS NULL)
    OR ("ai_provider" IN ('anthropic', 'teamsoclo') AND "category" = 'AI' AND "billing" = 'PREPAID' AND "credit_usd" > 0
      AND ("ai_provider" = 'teamsoclo' OR ("service_to" IS NULL AND "repeat_months" IS NULL AND "remind_days" IS NULL)))
  );

CREATE INDEX "platform_expenses_ai_provider_service_from_idx" ON "admin"."platform_expenses"("ai_provider", "service_from");
