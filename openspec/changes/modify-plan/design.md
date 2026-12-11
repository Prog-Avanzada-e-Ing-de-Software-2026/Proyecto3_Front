# Design: Modificar un plan existente (HU 6)

## Technical Approach

Reutilizar `PlanBuilderForm` con un prop opcional `initialPlan?: PlanDetalle` que activa el modo edición. La precarga extiende `valoresDesdePlan` para propagar la identidad de cada día (`diaId ← dia.id`) y —solo en edición— la `fechaDesde` real. `usePlanSubmit` recibe un `planId` opcional y deriva a `useUpdatePlan` (PUT) o `useCreatePlan` (POST). `PlanDetalleSection` agrega «Modificar» condicionada a `situacion !== 'finalizado'` y a recibir `onModificar`; el gate de permiso `plan:editar` y el estado activo del alumno viven en `AlumnoFicha`, que coordina la vista `'editar'` sin ruta nueva. (refs: proposal §Enfoque)

## Architecture Decisions

| # | Decisión | Alternativas | Elección y razón |
|---|----------|--------------|------------------|
| 1 | Reutilizar `PlanBuilderForm` con `initialPlan?` y modo edición | (a) `PlanEditForm` separado; (b) ruta `/planes/:id/editar` | Reutilizar. El constructor ya cubre bloques, días y prescripciones; un form nuevo duplicaría la lógica. La variación (precarga, título, alumno fijo, PUT) se expresa con un prop. Respeta DRY y `estructura.md` §2. |
| 2 | `diaId?: number` en `PlanFormValues`, poblado por `valoresDesdePlan` desde `dia.id`; en PUT se traduce a `id` | (a) índices por `orden`; (b) re-sincronizar con backend | `diaId` viaja con el día en `useFieldArray.move`, conservando identidad al reordenar. Día nuevo omite `diaId` (sin `id` en body); día eliminado no se envía. El schema `dias` gana `diaId: z.number().int().positive().optional()`. El path de edición añade `fechaDesde: plan.fechaDesde` (la copia la deja vacía). |
| 3 | `planesService.updatePlan(planId, body)` + `useUpdatePlan`; `usePlanSubmit(setError, { planId? })` ramifica POST/PUT | (a) switch en un único hook; (b) submit duplicado | `usePlanSubmit` llama incondicionalmente a `useCreatePlan` y `useUpdatePlan` (rules of hooks) y ramifica solo en `submit`: edición omite `alumnoId` y traduce `diaId → id`. `useUpdatePlan` invalida `['planes']` (cubre `detalle`, `listado`, `vigente`). |
| 4 | «Modificar» en `PlanDetalleSection`; `AlumnoFicha` gana vista `'editar'`; sin ruta/nav | (a) botón en el historial; (b) página dedicada | `PlanDetalleSection` ya tiene el `PlanDetalle`; muestra el botón si `onModificar` existe **AND** `data.situacion !== 'finalizado'`. El gate de permiso `useCan('plan:editar')` y `alumno.activo` viven en `AlumnoFicha` (contenedor), que sólo pasa el handler cuando corresponde; el detalle compartido no evalúa permisos. `useCan` devuelve `false` durante la carga de sesión, cumpliendo «no presentar disponible mientras cargan permisos». |
| 5 | UX edición: título «Modificar plan», éxito «Plan modificado correctamente», alumno fijo/deshabilitado, ocultar «Copiar de» | — | `PlanBuilderHeader` recibe `titulo`; `PlanBuilderMessages` recibe el mensaje de éxito; `PlanBaseFields` recibe `modoEdicion` para deshabilitar el `Select` de alumno y no renderizar `CopiaOrigenField`. Tras éxito se vuelve a `'detalle'` para reflejar el plan actualizado. |
| 6 | Mapeo de errores sin perder datos | — | `409 PLAN_FINALIZADO` → «El plan ya está finalizado…»; `409 PLAN_SOLAPADO` → mensaje de solapamiento; `400` con `errores` → por campo vía `setError`; `403` → sin acceso; `404` → no disponible; `network`/`timeout` → reintentar. Nunca se resetea el form en el `catch`. |
| 7 | Extender `PlanDetalle` con `situacion: SituacionPlan` y `dias[].id: number` | — | Campos garantizados por el contrato backend (`plan-detallado.response.ts`, `update-plan.dto.ts`). Se agregan requeridos; fixtures de tests existentes se ajustan mínimamente si el typecheck los rompe (sin tests nuevos, decisión 8). |
| 8 | Sin tests unitarios nuevos; checklist manual | (a) RED/GREEN por requisito | Convención del equipo para este cambio (proposal §Fuera de alcance). Los tests existentes deben seguir en verde (`yarn typecheck && yarn lint && yarn test`). |

## Data Flow

```
AlumnoFicha ('editar') ── initialPlan ──▶ PlanBuilderForm
   │                                       │ valoresDesdePlan (diaId, fechaDesde)
   │                                       ▼
   │                       PlanFormValues (dias[].diaId) ── submit ──▶ usePlanSubmit
   │                                       │ planId? ──▶ useUpdatePlan ──▶ planesService.updatePlan
   │                                       │             PUT /planes/:planId ──▶ 200 PlanDetalle
   │                                       │             invalidate ['planes'] ──▶ refetch detalle
   └── onGuardado (vuelve a 'detalle') ◀───┘
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `src/features/planes/types.ts` | Modify | `PlanDetalle` gana `situacion`, `dias[].id`; agrega `ModificarPlanRequest`/`ModificarPlanDia`. |
| `src/features/planes/api/planes.service.ts` | Modify | `updatePlan(planId, body)` → `PUT /planes/:planId`. |
| `src/features/planes/hooks/useUpdatePlan.ts` | Create | Mutation PUT + invalidación `['planes']`. |
| `src/features/planes/hooks/usePlanSubmit.ts` | Modify | `planId?`; ramifica POST/PUT; omite `alumnoId`, traduce `diaId→id`; errores de edición. |
| `src/features/planes/schemas/plan.schema.ts` | Modify | `diaId` opcional en `dias`. |
| `src/features/planes/components/plan-copy.ts` | Modify | `valoresDesdePlan` propaga `diaId`. |
| `src/features/planes/components/PlanBuilderForm.tsx` | Modify | `initialPlan`; `defaultValues` de edición con `fechaDesde`; pasa `planId` y flags. |
| `src/features/planes/components/PlanBuilderHeader.tsx` | Modify | Título dinámico «Modificar plan». |
| `src/features/planes/components/PlanBuilderMessages.tsx` | Modify | Éxito «Plan modificado correctamente». |
| `src/features/planes/components/PlanBaseFields.tsx` | Modify | Alumno deshabilitado; oculta «Copiar de» en edición. |
| `src/features/planes/components/PlanDetalleSection.tsx` | Modify | Botón «Modificar» visible cuando recibe `onModificar` y `situacion !== 'finalizado'`; sin `useCan`. |
| `src/features/alumnos/components/AlumnoFicha.tsx` | Modify | Vista `'editar'`, gate `plan:editar` + `alumno.activo` antes de pasar `onModificar`, callback de vuelta. |
| `src/features/auth/index.ts` | Create | Barrel público de `auth` que exporta `useCan` (evita import profundo). |

## Interfaces / Contracts

```ts
interface ModificarPlanDia { id?: number; fuerza: number[]; }
interface ModificarPlanRequest {
  fechaDesde: string; cantidadSemanas: number; objetivoId: number;
  comentario?: string; movilidad: number[]; core: number[];
  dias: ModificarPlanDia[]; prescripcionesSemanales: CrearPlanPrescripcion[];
}
// PUT /api/planes/:planId → 200 PlanDetalle (con situacion y dias[].id)
```

## Testing Strategy

Sin tests unitarios nuevos (decisión 8). Verificación: `yarn typecheck && yarn lint && yarn test` (tests existentes en verde) + checklist manual.

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary. Es UI + mutación HTTP por el cliente Axios compartido; la autorización real la valida el backend.

## Migration / Rollout

No migration required. Rollback: revertir el commit del cambio (sin migraciones ni cambios de backend).

## Risks

| Riesgo | Mitigación |
|--------|------------|
| `dias[].id` ausente si el mapper no lo devuelve | El contrato backend lo garantiza; verificar antes de implementar. |
| Pérdida de identidad al reordenar | `diaId` conservado por `useFieldArray.move`; traducción explícita en submit. |
| `situacion` ausente → botón siempre visible | Contrato garantiza `situacion`; se agrega al tipo. |
| Confundir copia vs edición (fecha, `diaId`) | Copia mantiene `fechaDesde` vacía; solo edición precarga fecha y traduce `diaId`. |
| Fixtures de tests rotos por tipos | Ajuste mínimo de fixtures; sin tests nuevos. |

## Manual Verification Checklist

1. Edición exitosa: detalle vigente → «Modificar» → cambiar objetivo y reordenar días → guardar → «Plan modificado correctamente» y el detalle refleja los cambios con los mismos `id` de días.
2. Plan finalizado: `situacion === 'finalizado'` → no aparece «Modificar».
3. Sin permiso: sesión sin `plan:editar` → no aparece.
4. Alumno inactivo: ficha de alumno dado de baja → no aparece.
5. 409 `PLAN_SOLAPADO`: editar `fechaDesde` para solapar → mensaje y datos conservados.
6. 409 `PLAN_FINALIZADO`: el backend responde finalizado → mensaje específico.
7. 400: día sin ejercicios → error por campo.
8. Red/timeout: desconectar → mensaje de reintento sin perder datos.
9. Alumno deshabilitado y «Copiar de» oculto en edición.
10. Cancelar edición → vuelve a detalle sin cambios.

## Open Questions

- Ninguna que bloquee el diseño.
