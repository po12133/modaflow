-- Export and import of the demo shop between environments. The admin role cannot read password
-- hashes nor create users or shops, so these two functions do it only for the demo.
CREATE OR REPLACE FUNCTION public.demo_account(p_tenant uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  result jsonb;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM tenants WHERE id = p_tenant AND demo_mode IS NOT NULL) THEN
    RAISE EXCEPTION 'DEMO_TENANT_REQUIRED';
  END IF;
  SELECT jsonb_build_object(
    'tenant', jsonb_build_object('id', t.id, 'name', t.name),
    'owner', jsonb_build_object('id', u.id, 'name', u.name, 'email', u.email, 'password_hash', u.password_hash)
  ) INTO result
  FROM tenants t
  JOIN tenant_memberships m ON m.tenant_id = t.id AND m.role = 'OWNER'
  JOIN users u ON u.id = m.user_id
  WHERE t.id = p_tenant
  ORDER BY m.created_at
  LIMIT 1;
  RETURN result;
END
$$;

-- Creates the demo owner and shop when they do not exist yet and returns the owner's user id.
CREATE OR REPLACE FUNCTION public.demo_import_account(p_tenant uuid, p_account jsonb, p_plan uuid, p_version uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_email text := lower(trim(p_account->'owner'->>'email'));
  v_user uuid;
BEGIN
  IF EXISTS (SELECT 1 FROM tenants WHERE demo_mode IS NOT NULL AND id <> p_tenant) THEN
    RAISE EXCEPTION 'DEMO_ALREADY_EXISTS';
  END IF;

  IF EXISTS (SELECT 1 FROM tenants WHERE id = p_tenant) THEN
    IF NOT EXISTS (SELECT 1 FROM tenants WHERE id = p_tenant AND demo_mode IS NOT NULL) THEN
      RAISE EXCEPTION 'DEMO_TENANT_TAKEN';
    END IF;
    SELECT user_id INTO v_user FROM tenant_memberships WHERE tenant_id = p_tenant AND role = 'OWNER' ORDER BY created_at LIMIT 1;
    RETURN v_user;
  END IF;

  SELECT id INTO v_user FROM users WHERE email = v_email;
  IF v_user IS NULL THEN
    v_user := CASE WHEN EXISTS (SELECT 1 FROM users WHERE id = (p_account->'owner'->>'id')::uuid)
                   THEN gen_random_uuid() ELSE (p_account->'owner'->>'id')::uuid END;
    INSERT INTO users (id, name, email, password_hash, email_verified_at, updated_at)
    VALUES (v_user, p_account->'owner'->>'name', v_email, p_account->'owner'->>'password_hash', now(), now());
  ELSIF EXISTS (SELECT 1 FROM tenant_memberships WHERE user_id = v_user) THEN
    RAISE EXCEPTION 'DEMO_EMAIL_TAKEN';
  END IF;

  INSERT INTO tenants (id, name, demo_mode, updated_at) VALUES (p_tenant, p_account->'tenant'->>'name', 'PREPARING', now());
  INSERT INTO tenant_memberships (id, tenant_id, user_id, role) VALUES (gen_random_uuid(), p_tenant, v_user, 'OWNER');
  INSERT INTO subscriptions (id, tenant_id, plan_id, plan_version_id, status, started_at, current_period_end, updated_at)
  VALUES (gen_random_uuid(), p_tenant, p_plan, p_version, 'ACTIVE', now(), '2100-01-01T00:00:00Z', now());
  RETURN v_user;
END
$$;

REVOKE ALL ON FUNCTION public.demo_account(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.demo_import_account(uuid, jsonb, uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.demo_account(uuid) TO "modaflow_admin";
GRANT EXECUTE ON FUNCTION public.demo_import_account(uuid, jsonb, uuid, uuid) TO "modaflow_admin";
