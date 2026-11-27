CREATE TYPE "ChargeKind" AS ENUM ('FULL', 'PRORATED_UPGRADE', 'SCHEDULED_DOWNGRADE');

ALTER TABLE "plan_change_requests" ADD COLUMN "charge_kind" "ChargeKind" NOT NULL DEFAULT 'FULL';

ALTER TABLE "subscriptions" ADD COLUMN "scheduled_plan_id" UUID,
ADD COLUMN "scheduled_plan_version_id" UUID,
ADD COLUMN "scheduled_from" TIMESTAMPTZ(3);

ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_scheduled_plan_id_fkey" FOREIGN KEY ("scheduled_plan_id") REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_scheduled_plan_version_id_fkey" FOREIGN KEY ("scheduled_plan_version_id") REFERENCES "plan_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_scheduled_consistent" CHECK (("scheduled_plan_id" IS NULL) = ("scheduled_from" IS NULL) AND ("scheduled_plan_version_id" IS NULL OR "scheduled_plan_id" IS NOT NULL));


GRANT UPDATE ("scheduled_plan_id", "scheduled_from") ON "subscriptions" TO "modaflow_app";
