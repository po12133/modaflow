ALTER TABLE "public"."plan_change_requests" DROP CONSTRAINT "plan_change_requests_tenant_discount_id_fkey";
ALTER TABLE "public"."plan_change_requests" ADD CONSTRAINT "plan_change_requests_tenant_discount_id_fkey"
  FOREIGN KEY ("tenant_discount_id") REFERENCES "public"."tenant_discounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

GRANT DELETE ON "public"."tenant_discounts" TO "modaflow_app";
