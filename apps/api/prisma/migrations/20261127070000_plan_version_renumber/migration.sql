ALTER TABLE "plan_versions" ALTER COLUMN "version" SET DATA TYPE DOUBLE PRECISION;

UPDATE "plan_versions" SET "version" = "version" + 100000, "code" = "code" || '-OLD';

WITH ranked AS (
  SELECT v."id",
         UPPER(p."code") AS plan_code,
         ROW_NUMBER() OVER (PARTITION BY v."plan_id" ORDER BY v."version" DESC) AS from_newest,
         ROW_NUMBER() OVER (PARTITION BY v."plan_id" ORDER BY v."version" ASC) AS from_oldest,
         COUNT(*) OVER (PARTITION BY v."plan_id") - 1 AS legacy_count
  FROM "plan_versions" v
  JOIN "plans" p ON p."id" = v."plan_id"
),
numbered AS (
  SELECT "id",
         plan_code,
         from_newest,
         from_oldest,
         LENGTH(GREATEST(legacy_count, 1)::text) AS digits
  FROM ranked
)
UPDATE "plan_versions" v
SET "version" = CASE WHEN n.from_newest = 1 THEN 1 ELSE n.from_oldest / POWER(10, n.digits) END,
    "code" = n.plan_code || '-V' || CASE WHEN n.from_newest = 1 THEN '1' ELSE '0.' || LPAD(n.from_oldest::text, n.digits, '0') END
FROM numbered n
WHERE v."id" = n."id";
