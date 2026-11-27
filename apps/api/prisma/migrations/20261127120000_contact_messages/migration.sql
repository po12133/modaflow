CREATE TYPE "ContactSource" AS ENUM ('PUBLIC', 'CUSTOMER');
CREATE TYPE "ContactStatus" AS ENUM ('NEW', 'ATTENDED');
ALTER TYPE "NotificationType" ADD VALUE 'CONTACT_MESSAGE';

CREATE TABLE "contact_messages" (
    "id" UUID NOT NULL,
    "source" "ContactSource" NOT NULL,
    "status" "ContactStatus" NOT NULL DEFAULT 'NEW',
    "tenant_id" UUID,
    "user_id" UUID,
    "name" VARCHAR(80) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "phone" VARCHAR(30),
    "subject" VARCHAR(120) NOT NULL,
    "message" VARCHAR(2000) NOT NULL,
    "ip" VARCHAR(64),
    "attended_at" TIMESTAMPTZ(3),
    "attended_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "contact_messages_valid" CHECK (
      ("source" = 'PUBLIC' AND "tenant_id" IS NULL) OR ("source" = 'CUSTOMER')
    ),
    CONSTRAINT "contact_messages_attended_consistent" CHECK (("status" = 'ATTENDED') = ("attended_at" IS NOT NULL))
);

CREATE INDEX "contact_messages_status_created_at_idx" ON "contact_messages"("status", "created_at");
CREATE INDEX "contact_messages_tenant_id_created_at_idx" ON "contact_messages"("tenant_id", "created_at");

ALTER TABLE "contact_messages" ADD CONSTRAINT "contact_messages_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "contact_messages" ADD CONSTRAINT "contact_messages_attended_by_id_fkey" FOREIGN KEY ("attended_by_id") REFERENCES "admin"."staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

REVOKE UPDATE, DELETE, TRUNCATE ON "contact_messages" FROM "modaflow_app";
GRANT SELECT, INSERT ON "contact_messages" TO "modaflow_app";
GRANT SELECT ON "contact_messages" TO "modaflow_admin";
GRANT UPDATE ("status", "attended_at", "attended_by_id") ON "contact_messages" TO "modaflow_admin";
