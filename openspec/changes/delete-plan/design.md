# Design

## Context

Ver `proposal.md`. El backend expone `DELETE /api/planes/:planId` (cambio `delete-plan` del backend; endpoint en PR #22, todavía no mergeado a `develop`). El frontend ya tiene `planes.service.ts`, `usePlanById`, `PlanDetalleSection` y `ConfirmationDialog`. `AlumnoFicha` concentra el flujo del profesor y conoce `alumno.activo`.

## Decisions

### D1. Servicio y mutación

`planesService.deletePlan(planId)` llama `api.delete('/planes/:id')`. `useDeletePlan` es una `useMutation` que invalida `['planes']` en `onSuccess`.

### D2. Acción en el detalle

`PlanDetalleSection` acepta `onEliminado?: () => void` y muestra «Eliminar» sólo si el handler está presente; el detalle compartido no evalúa permisos ni estado. La vista exclusiva del profesor decide por el estado del alumno: `AlumnoFicha` pasa `onEliminado={alumno.activo ? eliminarPlan : undefined}`; el alumno en `MiPlanPage` no pasa el callback y conserva el detalle de solo lectura. Alternativa descartada: duplicar el botón en la ficha o en cada tarjeta; el detalle ya es el punto de acción.

### D3. Confirmación y error

La acción usa `ConfirmationDialog` con título y descripción. Se extiende `ConfirmationDialog` con `getErrorMessage?: (error: unknown) => string` para mostrar el mensaje específico de `409 PLAN_CON_ENTRENAMIENTOS`; sin el prop conserva el mensaje actual. Alternativa descartada: un `AlertDialog` propio; duplicaría foco, cierre y estado.

### D4. Visibilidad por vista y estado

`plan:eliminar` se agrega a `PERMISSIONS`, pero `AlumnoFicha` no evalúa `useCan('plan:eliminar')`: al ser una vista exclusiva del profesor, ese gate duplicaría el criterio de acceso. La ficha condiciona `onEliminado` únicamente a `alumno.activo`; el detalle compartido sólo reacciona a que le pasen el handler, por lo que la vista del alumno sigue siendo de solo lectura. La UI sólo oculta la acción; el backend sigue siendo la autoridad. `useDeletePlan` invalida `['planes']` y el `onEliminado` vuelve al historial.

### D5. Pruebas

- `planes.service.test.ts`: `deletePlan` llama al endpoint.
- `useDeletePlan.test.tsx`: mutación e invalidación.
- `ConfirmationDialog.test.tsx`: `getErrorMessage`.
- `PlanDetalleSection.test.tsx`: acción visible/oculta, confirmación, éxito y 409.

## Risks / Trade-offs

- **Endpoint no mergeado** → el frontend se desarrolla contra el contrato acordado; hasta que el backend esté en `develop`, la acción devuelve error. Se documenta en el PR.
- **Mensaje de error** → `getErrorMessage` mantiene el comportamiento previo del diálogo para otros usos.
- **Ficha inactiva** → se oculta la acción; el backend sigue permitiendo la operación con las reglas existentes.

## Migration Plan

Sin migración. Rama `feature/delete-plan` en el frontend. Verificación con `yarn typecheck`, `yarn lint`, `yarn test`, `yarn build`, `yarn format:check` y `openspec validate delete-plan --strict`.

## Open Questions

Ninguna que cambie el contrato.
