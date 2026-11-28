INSERT INTO "categories" ("id", "name", "normalized_name", "sort_order", "created_at", "updated_at")
VALUES
  (gen_random_uuid(), 'Jeans', 'jeans', 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Tops', 'tops', 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Polerones y sudaderas', 'polerones y sudaderas', 11, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Chompas y suéteres', 'chompas y sueteres', 12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Abrigos', 'abrigos', 13, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Sacos y blazers', 'sacos y blazers', 14, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Chalecos', 'chalecos', 15, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Enterizos', 'enterizos', 16, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Conjuntos', 'conjuntos', 17, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Ropa deportiva', 'ropa deportiva', 18, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Calzas y leggings', 'calzas y leggings', 19, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("normalized_name") DO NOTHING;
