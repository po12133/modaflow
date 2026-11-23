ALTER TABLE "admin"."platform_expenses" ADD COLUMN "remind_days" SMALLINT;

UPDATE "admin"."platform_expenses" SET "remind_days" = 7 WHERE "billing" <> 'ONE_TIME' AND "reminder_closed_at" IS NULL;

ALTER TABLE "admin"."platform_expenses"
  ADD CONSTRAINT "platform_expenses_remind_valid" CHECK ("remind_days" IS NULL OR ("billing" <> 'ONE_TIME' AND "remind_days" BETWEEN 1 AND 60));
