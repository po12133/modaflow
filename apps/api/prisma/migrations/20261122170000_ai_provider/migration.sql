ALTER TABLE "integration_settings"
  ADD COLUMN "ai_provider" VARCHAR(20),
  ADD COLUMN "teamsoclo_api_key_enc" TEXT,
  ADD COLUMN "teamsoclo_api_key_hint" VARCHAR(8),
  ADD CONSTRAINT "integration_settings_ai_provider_valid" CHECK ("ai_provider" IS NULL OR "ai_provider" IN ('anthropic', 'teamsoclo'));
