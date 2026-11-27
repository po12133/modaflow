ALTER TABLE "platform_settings" ADD COLUMN "discount_qr_key" VARCHAR(300),
ADD COLUMN "discount_qr_expires_on" DATE,
ADD COLUMN "plan_change_qr_key" VARCHAR(300),
ADD COLUMN "plan_change_qr_expires_on" DATE;
