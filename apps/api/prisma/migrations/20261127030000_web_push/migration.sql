ALTER TABLE "public"."integration_settings"
  ADD COLUMN "firebase_project_id" VARCHAR(100),
  ADD COLUMN "firebase_api_key" VARCHAR(100),
  ADD COLUMN "firebase_sender_id" VARCHAR(40),
  ADD COLUMN "firebase_app_id" VARCHAR(100),
  ADD COLUMN "firebase_vapid_key" VARCHAR(200),
  ADD COLUMN "firebase_service_account_enc" TEXT,
  ADD COLUMN "firebase_service_account_hint" VARCHAR(8);

ALTER TABLE "public"."notifications" ADD COLUMN "push_status" "public"."EmailStatus" NOT NULL DEFAULT 'NOT_APPLICABLE';

CREATE TABLE "public"."push_devices" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token" VARCHAR(512) NOT NULL,
    "user_agent" VARCHAR(300),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_seen_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "push_devices_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "push_devices_token_key" ON "public"."push_devices"("token");
CREATE INDEX "push_devices_user_id_idx" ON "public"."push_devices"("user_id");
ALTER TABLE "public"."push_devices" ADD CONSTRAINT "push_devices_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

GRANT SELECT, INSERT, UPDATE, DELETE ON "public"."push_devices" TO "modaflow_app";
GRANT SELECT, DELETE ON "public"."push_devices" TO "modaflow_admin";
GRANT UPDATE ("push_status") ON "public"."notifications" TO "modaflow_admin";
