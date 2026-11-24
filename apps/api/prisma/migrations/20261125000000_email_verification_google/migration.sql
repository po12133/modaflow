ALTER TABLE "public"."users" ALTER COLUMN "password_hash" DROP NOT NULL;
ALTER TABLE "public"."users" ADD COLUMN "email_verified_at" TIMESTAMPTZ(3);
ALTER TABLE "public"."users" ADD COLUMN "google_sub" VARCHAR(255);
CREATE UNIQUE INDEX "users_google_sub_key" ON "public"."users"("google_sub");

UPDATE "public"."users" SET "email_verified_at" = "created_at" WHERE "email_verified_at" IS NULL;

CREATE TABLE "public"."email_verification_codes" (
    "user_id" UUID NOT NULL,
    "code_hash" CHAR(64) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "sent_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "email_verification_codes_pkey" PRIMARY KEY ("user_id")
);

ALTER TABLE "public"."email_verification_codes" ADD CONSTRAINT "email_verification_codes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

GRANT SELECT, INSERT, UPDATE, DELETE ON "public"."email_verification_codes" TO "modaflow_app";
GRANT SELECT ("email_verified_at") ON "public"."users" TO "modaflow_admin";
