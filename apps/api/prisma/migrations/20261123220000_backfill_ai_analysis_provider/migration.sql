UPDATE "public"."ai_analyses" AS a
SET "provider" = COALESCE(
  (
    SELECT l."after" -> 'changed' ->> 'aiProvider'
    FROM "admin"."audit_logs" AS l
    WHERE l."action" = 'INTEGRATION_UPDATED'
      AND l."after" -> 'changed' ->> 'aiProvider' IS NOT NULL
      AND l."created_at" <= a."created_at"
    ORDER BY l."created_at" DESC
    LIMIT 1
  ),
  'anthropic'
)
WHERE a."provider" IS NULL;
