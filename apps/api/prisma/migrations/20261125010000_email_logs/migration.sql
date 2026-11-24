CREATE TYPE "public"."EmailLogStatus" AS ENUM ('SENT', 'FAILED', 'SKIPPED', 'DISABLED');

ALTER TABLE "public"."platform_settings" ADD COLUMN "disabled_email_kinds" TEXT[] DEFAULT ARRAY[]::TEXT[];

CREATE TABLE "public"."email_logs" (
    "id" UUID NOT NULL,
    "kind" VARCHAR(40) NOT NULL,
    "recipients" TEXT[],
    "user_id" UUID,
    "tenant_id" UUID,
    "notification_id" UUID,
    "subject" VARCHAR(300) NOT NULL,
    "body" TEXT,
    "status" "public"."EmailLogStatus" NOT NULL,
    "error" VARCHAR(500),
    "resend_of_id" UUID,
    "staff_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "email_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "email_logs_created_at_idx" ON "public"."email_logs"("created_at");
CREATE INDEX "email_logs_kind_created_at_idx" ON "public"."email_logs"("kind", "created_at");
CREATE INDEX "email_logs_status_created_at_idx" ON "public"."email_logs"("status", "created_at");

GRANT SELECT, INSERT ON "public"."email_logs" TO "modaflow_app";
REVOKE UPDATE, DELETE, TRUNCATE ON "public"."email_logs" FROM "modaflow_app";
GRANT SELECT, INSERT ON "public"."email_logs" TO "modaflow_admin";
