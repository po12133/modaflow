CREATE TYPE "admin"."ExpenseCategory" AS ENUM ('SERVER', 'AI', 'STORAGE', 'DOMAIN', 'EMAIL', 'PAYMENT_FEES', 'MARKETING', 'TAXES', 'OTHER');
CREATE TYPE "admin"."ExpenseCurrency" AS ENUM ('BOB', 'USD');

CREATE TABLE "admin"."platform_expenses" (
    "id" UUID NOT NULL,
    "spent_on" DATE NOT NULL,
    "concept" VARCHAR(120) NOT NULL,
    "category" "admin"."ExpenseCategory" NOT NULL,
    "provider" VARCHAR(80),
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" "admin"."ExpenseCurrency" NOT NULL DEFAULT 'BOB',
    "exchange_rate" DECIMAL(10,4),
    "amount_bob" DECIMAL(12,2) NOT NULL,
    "note" VARCHAR(500),
    "receipt_key" VARCHAR(300),
    "receipt_type" VARCHAR(40),
    "created_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "platform_expenses_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "platform_expenses_amount_positive" CHECK ("amount" > 0 AND "amount_bob" > 0),
    CONSTRAINT "platform_expenses_rate_matches_currency" CHECK (("currency" = 'BOB' AND "exchange_rate" IS NULL) OR ("currency" = 'USD' AND "exchange_rate" > 0))
);

CREATE INDEX "platform_expenses_spent_on_idx" ON "admin"."platform_expenses"("spent_on");

ALTER TABLE "admin"."platform_expenses" ADD CONSTRAINT "platform_expenses_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "admin"."staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

GRANT SELECT, INSERT, UPDATE, DELETE ON "admin"."platform_expenses" TO "modaflow_admin";
