# Proposal

## Why

La HU 7 permite al profesor eliminar un plan cargado que todavía no fue utilizado. El backend expone `DELETE /api/planes/:planId` (cambio `delete-plan` del backend), pero el frontend no ofrece la acción ni la confirmación.

## What Changes

- Agregar `deletePlan` al servicio de planes y `useDeletePlan` con invalidación de `['planes']`.
- Mostrar «Eliminar» con `ConfirmationDialog` en el detalle del plan de un alumno activo dentro de la vista exclusiva del profesor.
- Informar el éxito y el bloqueo por entrenamientos (`409 PLAN_CON_ENTRENAMIENTOS`).
- Ocultar la acción a un alumno y a una ficha de alumno inactivo.
- Agregar `plan:eliminar` al catálogo de permisos del frontend.

## Capabilities

### New Capabilities

- `planes-eliminacion`: eliminación de un plan con confirmación y manejo del bloqueo por entrenamientos.

### Modified Capabilities

Ninguna. El alta, la consulta y el historial no cambian.

## Impact

- **Feature `planes`:** `planes.service.ts`, `useDeletePlan`, `PlanDetalleSection`.
- **Feature `alumnos`:** `AlumnoFicha` pasa el callback de eliminación y refresca la ficha.
- **UI compartida:** `ConfirmationDialog` admite un mensaje de error derivado del fallo.
- **Permisos:** `plan:eliminar` en `src/permissions/permissions.ts`.
- **Endpoint:** `DELETE /api/planes/:planId`.
- **Sin backend propio, migraciones ni dependencias nuevas.**

## Fuera de alcance

- Modificar el plan (HU 6).
- Seguimiento de planes (HU 5).
- Cambios en el backend, rutas o navegación.
