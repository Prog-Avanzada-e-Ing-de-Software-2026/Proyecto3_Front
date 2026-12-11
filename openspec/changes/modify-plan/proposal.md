# Proposal: modify-plan

## Objetivo y contexto

La HU 6 exige que un profesor pueda modificar un plan existente de un alumno asignado. El backend ya expone `PUT /api/planes/:planId` (permiso `plan:editar`) con las mismas validaciones del alta, rechazo de `alumnoId`/`numeroPlan` (400), códigos de conflicto `PLAN_FINALIZADO` y `PLAN_SOLAPADO` (409), y respuesta de detalle con `situacion` y `dias[].id`. El frontend hoy solo permite crear y copiar; no tiene servicio de actualización, ni modo edición en el constructor, ni acción "Modificar" en el detalle.

## Alcance

### In Scope

- `planesService.updatePlan(planId, body)` — PUT `/planes/:planId` — y hook `useUpdatePlan` con invalidación de `['planes']`.
- `PlanBuilderForm` acepta `initialPlan?: PlanDetalle` (modo edición): precarga mediante `valoresDesdePlan`, submit por PUT, título "Modificar plan", mensaje de éxito "Plan modificado", campo alumno deshabilitado, selector de copia oculto.
- Mapeo `dia.id` ↔ `diaId` solo en modo edición para conservar identidad de días al reordenar; una copia no hereda `diaId`.
- Acción "Modificar" en `PlanDetalleSection`, visible cuando `situacion !== 'finalizado'` y el usuario tiene `plan:editar`.
- Vista `'editar'` en `AlumnoFicha` (sin ruta nueva); vuelve a `'detalle'` al cancelar o tras éxito.
- Manejo de errores: 409 `PLAN_FINALIZADO`, 409 `PLAN_SOLAPADO`, 400 (campo y root), 403, 404, red/timeout.
- Extender `PlanDetalle` con `situacion: SituacionPlan` y `dias[].id: number`.

### Fuera de alcance

- Edición de entrenamientos registrados sobre el plan.
- Cambio de alumno destinatario o de número de plan.
- Ruta dedicada `/planes/:id/editar` o navegación externa a la ficha.
- Nuevos archivos de prueba unitaria (`.test.*`); solo ajustes mínimos de fixtures si un cambio de tipo los rompe.
- Modificaciones al backend ni a su contrato.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `planes`: el constructor admite modo edición con precarga, submit por PUT y conservación de identidad de días; el detalle ofrece acción "Modificar" condicionada a `situacion` y permiso.

## Enfoque

Reutilizar el constructor existente (`PlanBuilderForm`) con un prop `initialPlan` que activa el modo edición. `valoresDesdePlan` se extiende para propagar `diaId` desde `dia.id` solo en edición; el submit traduce `diaId` de vuelta a `id` en el body del PUT y omite `alumnoId`. `usePlanSubmit` se parametriza para aceptar un `planId` y un callback `onSuccess`, delegar en `useUpdatePlan` en lugar de `useCreatePlan` y notificar directamente desde la rama de éxito. `PlanDetalleSection` agrega un botón "Modificar" que pasa la vista de `AlumnoFicha` a `'editar'`, pasando el `PlanDetalle` como `initialPlan`.

## Trazabilidad

- **HU 6** — Modificar un plan de un alumno asignado.
- **RN-02, RN-03, RN-04, RN-05, RN-06, RN-07, RN-08, RN-09** — validaciones del alta que aplican a la modificación.
- **RN-12, RN-14, RN-34, RN-35** — autorización, plan finalizado no editable, asignación profesor-alumno.
- **Backend spec:** `openspec/changes/modify-plan/specs/planes/spec.md`.

## Riesgos

| Riesgo | Probabilidad | Mitigación |
|--------|-------------|------------|
| El detalle no trae `dias[].id` si el backend no actualizó el mapper | Baja | Verificar el contrato real antes de implementar; el spec del backend ya lo garantiza |
| Reordenar días pierde identidad si el mapeo `diaId` ↔ `id` se rompe | Media | El `useFieldArray` conserva el `diaId` como campo del form; el submit lo traduce explícitamente |
| `situacion` no llega en el detalle y la acción "Modificar" aparece siempre | Baja | El spec del backend exige `situacion` en el detalle; se agrega al tipo y se verifica |

## Estrategia de verificación manual

1. **Edición exitosa:** abrir detalle de un plan vigente → "Modificar" → cambiar objetivo y reordenar días → enviar → confirmar "Plan modificado" y que el detalle refleja los cambios con los mismos `id` de días.
2. **Plan finalizado:** abrir detalle de un plan con `situacion: "finalizado"` → confirmar que no aparece "Modificar".
3. **Sin permiso:** sesión sin `plan:editar` → confirmar que "Modificar" no aparece en ningún plan.
4. **Conflicto 409:** editar `fechaDesde` para solapar con otro plan vigente → confirmar mensaje de solapamiento.
5. **Validación 400:** enviar con día sin ejercicios → confirmar mensaje por campo.
6. **Red/timeout:** desconectar red y enviar → confirmar mensaje de conexión.
7. **Alumno deshabilitado:** en modo edición, confirmar que el campo alumno está deshabilitado y muestra el nombre original.
8. **Cancelar edición:** pulsar "Cancelar" en modo edición → volver al detalle sin cambios.

## Rollback Plan

Revertir el commit del cambio. No hay migraciones ni cambios de backend; el frontend vuelve al estado anterior sin efectos colaterales.

## Success Criteria

- [ ] `PUT /api/planes/:planId` se invoca correctamente desde el constructor en modo edición.
- [ ] Los `id` de días se conservan al reordenar y se envían en el body.
- [ ] "Modificar" solo es visible con `situacion !== 'finalizado'` y permiso `plan:editar`.
- [ ] Los errores 409, 400, 403, 404 y de red se comunican con mensajes diferenciados.
- [ ] `yarn typecheck && yarn lint` pasan sin errores nuevos.
