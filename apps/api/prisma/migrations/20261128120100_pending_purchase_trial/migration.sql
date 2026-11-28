-- The subscriber API never changes a subscription's plan, status or dates. The only
-- exception is this narrow transition: a direct purchase still waiting for its first
-- payment switches to the free trial. Plan, start and end come from the database.
CREATE FUNCTION "public"."mf_start_trial_from_pending"(p_subscription_id uuid, p_version_id uuid)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = "public", pg_temp
AS $$
DECLARE
  v_plan uuid;
  v_days integer;
  v_end timestamptz;
BEGIN
  SELECT p."id", COALESCE(s."trial_days", p."duration_days")
    INTO v_plan, v_days
    FROM "plan_versions" v
    JOIN "plans" p ON p."id" = v."plan_id" AND p."is_trial"
    LEFT JOIN "platform_settings" s ON s."id" = 1
   WHERE v."id" = p_version_id;
  IF v_plan IS NULL OR v_days IS NULL THEN
    RAISE EXCEPTION 'mf_start_trial_from_pending: % is not a trial plan version', p_version_id;
  END IF;
  v_end := now() + make_interval(days => v_days);
  UPDATE "subscriptions"
     SET "plan_id" = v_plan, "plan_version_id" = p_version_id, "status" = 'TRIALING',
         "started_at" = now(), "current_period_end" = v_end, "updated_at" = now()
   WHERE "id" = p_subscription_id AND "status" = 'PENDING_PAYMENT';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'mf_start_trial_from_pending: subscription % is not waiting for payment', p_subscription_id;
  END IF;
  RETURN v_end;
END
$$;

REVOKE ALL ON FUNCTION "public"."mf_start_trial_from_pending"(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."mf_start_trial_from_pending"(uuid, uuid) TO "modaflow_app";
