UPDATE "public"."catalog_order_requests" SET "code" = 'MF-' || "code" WHERE "code" NOT LIKE 'MF-%';
