CREATE TABLE "site_visits" (
    "id" UUID NOT NULL,
    "path" VARCHAR(60) NOT NULL,
    "visitor_id" VARCHAR(40) NOT NULL,
    "source" VARCHAR(20) NOT NULL,
    "device" VARCHAR(10) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_visits_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "site_visits_created_at_idx" ON "site_visits"("created_at");

REVOKE UPDATE, DELETE, TRUNCATE ON "site_visits" FROM "modaflow_app";
GRANT SELECT, INSERT ON "site_visits" TO "modaflow_app";
GRANT SELECT, DELETE ON "site_visits" TO "modaflow_admin";
