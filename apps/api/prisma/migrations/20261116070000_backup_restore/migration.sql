ALTER TABLE "admin"."backups" DROP CONSTRAINT "backups_created_by_id_fkey";

ALTER TABLE "admin"."backups" ALTER COLUMN "created_by_id" DROP NOT NULL;

ALTER TABLE "admin"."backups" ADD COLUMN "created_by_email" VARCHAR(254) NOT NULL DEFAULT '';

UPDATE "admin"."backups" b SET "created_by_email" = s."email" FROM "admin"."staff" s WHERE s."id" = b."created_by_id";

ALTER TABLE "admin"."backups" ADD CONSTRAINT "backups_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "admin"."staff"("id") ON DELETE SET NULL ON UPDATE CASCADE;
