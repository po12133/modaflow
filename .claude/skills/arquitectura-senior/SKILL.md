---
name: arquitectura-senior
description: Reglas de arquitectura obligatorias de ModaFlow. Cargar antes de escribir, modificar, revisar o planificar cualquier código del monorepo (apps/web, apps/admin-web, apps/api, packages/ui), incluidas migraciones, DTOs, componentes, páginas, acciones y servicios.
---

# Arquitectura senior de ModaFlow

Todo código nuevo o modificado debe respetar estas reglas. Si una implementación las rompe: **detenerse, explicar el conflicto y proponer una alternativa correcta** antes de escribir código.

Stack real: Next.js 16 (web, admin-web), NestJS + Prisma + PostgreSQL (api, admin-api), `packages/ui` compartido, Firebase solo para notificaciones push web. Donde las reglas originales hablan de Firestore, Typesense o Cloud Functions, se aplica el principio equivalente indicado abajo.

## Regla de oro (antes de codear)

Responder:
1. ¿Qué responsabilidad tiene este código?
2. ¿En qué capa va?
3. ¿Ya existe algo reutilizable (en la app o en `packages/ui`)?
4. ¿Crea una dependencia en sentido incorrecto?
5. ¿Escala con miles de tiendas y usuarios?

**CONFIG declara, LIB decide, SERVICES comunica, COMPONENTS muestra, PAGES compone, AUTH protege.**

## 1. Una responsabilidad por capa

| Capa | Web / admin-web | API |
|---|---|---|
| config | `src/config/*` constantes, catálogos, tablas de opciones | `config/*`, `*-fields.ts`, catálogos |
| types | `src/types/*`, `packages/ui/src/types/*` | `dto.ts`, tipos de Prisma generados |
| lib / utils | `src/lib/*` funciones puras, testeables sin red ni navegador | helpers puros (`*-rules.ts`, `*-math.ts`, `*-config.ts`) |
| services | `src/services/*` llamadas a la API (`server-only`) o al navegador/proveedor (Firebase, cámara); `src/actions/*` server actions | `*.service.ts` (Prisma, SMTP, S3, FCM, IA) |
| components | `src/components/{ui,common,<feature>}` | — |
| pages | `src/app/**/page.tsx`, `layout.tsx` | `*.controller.ts` compone servicios |
| auth | `lib/dal.ts`, guards de layout | guards (`SessionGuard`, `TenantScoped`, `SuperadminOnly`) |

## 2. Dependencias en un solo sentido

`config → lib → services → components/pages`. Sin ciclos. Una capa inferior nunca importa de una superior.
- `lib` no importa `services`, React ni SDKs.
- Los SDKs de infraestructura (Prisma, Firebase, AWS, nodemailer) solo viven en services. La UI recibe datos y callbacks, nunca clientes del proveedor.
- Un componente que necesita I/O lo hace a través de una server action o de un módulo de `services/`, nunca con `fetch` directo a un proveedor.

## 3. Container / Template

Separar comportamiento (`x.tsx`) de presentación (`x.tpl.tsx`) cuando el componente mezcla estado, efectos o llamadas con mucho marcado. No forzarlo en componentes chicos.

## 4. Diseño atómico

- `components/ui`: piezas base sin lógica de negocio (preferir `packages/ui` si sirve a ambas apps).
- `components/common`: piezas reutilizables entre features.
- `components/<feature>`: piezas de una funcionalidad.
- Barrels (`index.ts`) solo si simplifican imports, sin romper el tree-shaking de componentes cliente.

## 5. TypeScript estricto

`strict` activo. Sin `any` (usar `unknown` y estrechar). Tipos centralizados y reutilizados: no duplicar interfaces entre web y admin-web si pueden vivir en `packages/ui/src/types`.

## 6. Límites de tamaño

- `page.tsx` / `layout.tsx`: **80 líneas**.
- Components, lib, services, config, actions, controllers y servicios de la API: **200 líneas**.
- Si se supera: **dividir por responsabilidad**. No compactar líneas ni subir el límite.
- Los specs y el código generado (`src/generated`) quedan fuera.

## 7. Escalabilidad (equivalente a "Firebase y escalabilidad")

- Consultas con índices (`@@index` en Prisma) para cada filtro u orden frecuente.
- Paginación en todo listado.
- Sin N+1: usar `include`/`select`, `IN (...)` o agregaciones SQL.
- Sin lecturas duplicadas: `cache()` de React en services de Next.
- Lo sensible o pesado (cobros, IA, correos, push, vencimientos) va en la API o en jobs de admin-api, nunca en el navegador.
- RLS por tenant y roles de base de datos (`modaflow_app`, `modaflow_admin`): toda tabla nueva lleva sus `GRANT` en la migración.

## 8. Búsqueda (equivalente a "Firestore → Typesense")

Si se agrega un motor de búsqueda, se sincroniza desde la API (transacción, job o evento de base de datos), nunca desde la UI.

## 9. Tooling

Path aliases (`@/`, `@modaflow/ui`), ESLint (web, admin-web, ui), oxlint (api), Prettier (`.prettierrc.json`, ancho 160; la API usa comillas simples), Husky + lint-staged (`.husky/pre-commit` corre lint y formato sobre lo staged), TS strict y Vitest.
- Pruebas: `*.spec.ts` en la API y `*.test.ts` junto a `src/lib` en web y admin-web. Toda función nueva en `lib/` lleva su prueba.
- Comandos de raíz: `npm test`, `npm run lint`, `npm run format`, `npm run format:check`.
- Antes de terminar, en cada app tocada: `node_modules/.bin/tsc --noEmit -p apps/<app>`, el lint de los archivos tocados y `vitest run`.

## 10. Proveedores intercambiables

Cambiar de Firebase, S3, SMTP o proveedor de IA no debe obligar a reescribir la UI. Las reglas de negocio se prueban sin infraestructura (lib pura y specs).

## 11. Comentarios

No agregar comentarios generados por IA (explicaciones obvias, narración del cambio, "// ahora hacemos X"). Solo se permite un comentario cuando explica un *porqué* no evidente.

## 12. Cierre de cambios grandes

Al terminar cambios grandes, entregar al usuario (sin ejecutarlos) los comandos:

```
git add .
git commit -m "<mensaje corto>"
```

## Stack de desarrollo

- Docker: `POSTGRES_HOST_PORT=5433 docker compose -f deploy/development/compose.yaml --env-file .env up -d --no-build`.
- Migraciones: servicio `migrate` con el volumen de `apps/api/prisma` montado.
- Rutas nuevas en web: reiniciar `modaflow-dev-web-1` y correr `npx next typegen`.
- Una dependencia nueva obliga a reconstruir la imagen con `docker buildx build`.
