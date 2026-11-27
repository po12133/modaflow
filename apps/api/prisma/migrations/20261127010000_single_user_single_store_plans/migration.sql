-- Every plan is one user and one store (these limits were never enforced).
UPDATE "plans" SET "max_users" = 1, "max_branches" = 1;
UPDATE "plan_versions" SET "max_users" = 1, "max_branches" = 1;

-- Remove the multi-user / multi-store promises from the public plan texts.
UPDATE "plans" SET "highlights" = array_remove(array_remove("highlights", 'Hasta 3 usuarios'), 'Hasta 10 usuarios y 3 sucursales');
UPDATE "plans" SET "tagline" = 'Para tiendas con mucho inventario y gestión completa.'
WHERE "code" = 'premium' AND "tagline" = 'Para tiendas con sucursales y equipo.';
