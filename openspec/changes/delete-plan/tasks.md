# Tasks

## 1. Contrato y mutación

- [x] 1.1 Agregar `deletePlan` a `planes.service.ts` y `plan:eliminar` a `PERMISSIONS`; verificado en `planes.service.test.ts`.
- [x] 1.2 Implementar `useDeletePlan` con invalidación de `['planes']`; verificado en `useDeletePlan.test.tsx`.

## 2. UI de eliminación

- [x] 2.1 Extender `ConfirmationDialog` con `getErrorMessage`; verificado en `ConfirmationDialog.test.tsx` (mensaje derivado y comportamiento previo).
- [x] 2.2 Agregar la acción «Eliminar» a `PlanDetalleSection`, visible sólo cuando recibe `onEliminado`, con confirmación, éxito y `409`; verificado en `PlanDetalleSection.test.tsx` (visible/oculta, éxito y conflicto).
- [x] 2.3 Integrar `onEliminado` en `AlumnoFicha` condicionado únicamente a `alumno.activo`, sin gate `useCan('plan:eliminar')` por ser una vista exclusiva del profesor; el detalle compartido sólo reacciona al handler y la vista del alumno sigue en solo lectura. Volver al historial; el build y la suite cubren la integración.

## 3. Verificación

- [x] 3.1 Ejecutar `yarn typecheck`, `yarn lint`, los tests con Node 24, `yarn build`, `prettier --check` de los archivos tocados y `openspec validate delete-plan --strict`.

## Evidencia

- `yarn typecheck`: pasa.
- `yarn lint`: 0 errores; 4 warnings preexistentes (`max-lines` en archivos del constructor de plan).
- Tests: `npx node@24 node_modules/vitest/vitest.mjs run` → **43 archivos, 161 tests** en verde. Bajo carga, un test de restauración (`RequestRestauracionPage.test.tsx`) puede exceder el timeout de 5 s por lentitud del entorno; en aislamiento pasa.
- `yarn build`: pasa (Vite 8; warning de tamaño de chunk preexistente).
- Formato: los archivos tocados pasan `prettier --check`. En la revisión 2.3.3, el `yarn format:check` global marca 161 archivos por fin de línea del checkout en Windows, incluidos archivos no tocados; los dos archivos de código de esta revisión no figuran entre ellos, así que no es una regresión de este cambio.
- `openspec validate delete-plan --strict`: válido.
- Runtime: el entorno tiene Node 22.14; la suite del front no inicia workers con esa versión, así que se ejecutó con `npx node@24` (Node 24.23.0), que es el `engines.node` del proyecto.
