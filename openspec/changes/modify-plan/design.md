# Design: Modificar un plan existente (HU 6)

## Technical Approach

Reutilizar `PlanBuilderForm` con un prop opcional `initialPlan?: PlanDetalle` que activa el modo edición. La precarga extiende `valoresDesdePlan` para propagar la identidad de cada día (`diaId ← dia.id`) y la `fechaDesde` real **solo en edición**; una copia no hereda la identidad del agregado original. `usePlanSubmit` recibe un `planId` opcional y un callback `onSuccess`, deriva a `useUpdatePlan` (PUT) o `useCreatePlan` (POST) y ejecuta el callback directamente en la rama de éxito. `PlanDetalleSection` agrega «Modificar» condicionada a `situacion !== 'finalizado'` y a recibir `onModificar`; el gate de permiso `plan:editar` vive en `AlumnoFicha`, que coordina la vista `'editar'` sin ruta nueva. (refs: proposal §Enfoque)

## Architecture Decisions

| # | Decisión | Alternativas | Elección y razón |
|---|----------|--------------|------------------|
| 1 | Reutilizar `PlanBuilderForm` con `initialPlan?` y modo edición | (a) `PlanEditForm` separado; (b) ruta `/planes/:id/editar` | Reutilizar. El constructor ya cubre bloques, días y prescripciones; un form nuevo duplicaría la lógica. La variación (precarga, título, alumno fijo, PUT) se expresa con un prop. Respeta DRY y `estructura.md` §2. |
| 2 | `diaId?: number` en `PlanFormValues`, poblado por `valoresDesdePlan` desde `dia.id` solo si `opciones.modoEdicion === true`; en PUT se traduce a `id` | (a) índices por `orden`; (b) re-sincronizar con backend | `diaId` viaja con el día en `useFieldArray.move`, conservando identidad al reordenar en edición. Día nuevo omite `diaId` (sin `id` en body); día eliminado no se envía. El schema `dias` gana `diaId: z.number().int().positive().optional()`. La edición añade `fechaDesde: plan.fechaDesde`; la copia deja la fecha vacía y omite `diaId` para no mezclar la identidad del plan original con el alta. |
| 3 | `planesService.updatePlan(planId, body)` + `useUpdatePlan`; `usePlanSubmit(setError, { planId?, onSuccess? })` ramifica POST/PUT | (a) switch en un único hook; (b) submit duplicado | `usePlanSubmit` llama incondicionalmente a `useCreatePlan` y `useUpdatePlan` (rules of hooks) y ramifica solo en `submit`: edición omite `alumnoId` y traduce `diaId → id`. Tras `setRegistrado(plan)`, ejecuta `onSuccess` directamente una vez por mutación exitosa; no necesita un efecto observando `registrado`. `useUpdatePlan` sincroniza el detalle de inmediato con la respuesta del PUT usando `queryClient.setQueryData(['planes','detalle',planId], plan)` y luego `await queryClient.invalidateQueries({ queryKey: ['planes'] })` (cubre `detalle`, `listado`, `vigente`). La escritura directa en caché se justifica según la convención de `AGENTS.md` §5: evita que el detalle muestre datos previos durante el refetch y garantiza que una nueva edición precargue los `id` y valores persistidos; la invalidación posterior reconcilia todo con el servidor. |
| 4 | «Modificar» en `PlanDetalleSection`; `AlumnoFicha` gana vista `'editar'`; sin ruta/nav | (a) botón en el historial; (b) página dedicada | `PlanDetalleSection` ya tiene el `PlanDetalle`; muestra el botón si `onModificar` existe **AND** `data.situacion !== 'finalizado'`. El gate de permiso `useCan('plan:editar')` vive en `AlumnoFicha` (contenedor), que sólo pasa el handler cuando corresponde; el detalle compartido no evalúa permisos. `useCan` devuelve `false` durante la carga de sesión, cumpliendo «no presentar disponible mientras cargan permisos». |
| 5 | UX edición: título «Modificar plan», éxito «Plan modificado correctamente», alumno fijo/deshabilitado, ocultar «Copiar de» | — | `PlanBuilderHeader` recibe `titulo`; `PlanBuilderMessages` recibe el mensaje de éxito; `PlanBaseFields` recibe `modoEdicion` para deshabilitar el `Select` de alumno y no renderizar `CopiaOrigenField`. `PlanBuilderForm` pasa `onGuardado` como `onSuccess`: la mutación lo invoca directamente una sola vez en su rama de éxito, sin `useEffect` ni `useRef` de notificación. Al volver a `'detalle'`, `AlumnoFicha` conserva `mensajeExito` y `PlanDetalleSection` muestra el `Alert` persistente con el plan actualizado. Mientras la mutación está pendiente, los controles de salida se deshabilitan: `PlanBuilderHeader` deshabilita la flecha de volver y Cancelar (en la variante `Link` renderiza un control deshabilitado para impedir la navegación) y `AlumnoFicha` deshabilita «Volver a mis alumnos» y las pestañas vía `onSavingChange`, para no presentar como cancelada una operación que sí se persistió. |
| 6 | Mapeo de errores sin perder datos | — | `409 PLAN_FINALIZADO` → «El plan ya está finalizado…»; `409 PLAN_SOLAPADO` → mensaje de solapamiento; `400` con `errores` → por campo vía `setError`; `403` → sin acceso; `404` → no disponible; `network`/`timeout` → reintentar. Nunca se resetea el form en el `catch`. |
| 7 | Extender `PlanDetalle` con `situacion: SituacionPlan` y `dias[].id: number` | — | Campos garantizados por el contrato backend (`plan-detallado.response.ts`, `update-plan.dto.ts`). Se agregan requeridos; fixtures de tests existentes se ajustan mínimamente si el typecheck los rompe (sin tests nuevos, decisión 8). |
| 8 | Sin tests unitarios nuevos; checklist manual | (a) RED/GREEN por requisito | Convención del equipo para este cambio (proposal §Fuera de alcance). Los tests existentes deben seguir en verde (`yarn typecheck && yarn lint && yarn test`). |

## Data Flow

```
AlumnoFicha ('editar') ── initialPlan ──▶ PlanBuilderForm
   │                                       │ valoresDesdePlan (diaId y fechaDesde solo en edición)
   │                                       ▼
   │                       PlanFormValues (dias[].diaId) ── submit ──▶ usePlanSubmit
   │                                       │ planId? ──▶ useUpdatePlan ──▶ planesService.updatePlan
   │                                       │             PUT /planes/:planId ──▶ 200 PlanDetalle
   │                                       │             setQueryData ['planes','detalle',planId] ──▶ detalle inmediato
   │                                       │             invalidate ['planes'] ──▶ refetch listado/vigente/detalle
   └── onGuardado (vuelve a 'detalle') ◀───┘
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `src/features/planes/types.ts` | Modify | `PlanDetalle` gana `situacion`, `dias[].id`; agrega `ModificarPlanRequest`/`ModificarPlanDia`. |
| `src/features/planes/api/planes.service.ts` | Modify | `updatePlan(planId, body)` → `PUT /planes/:planId`. |
| `src/features/planes/hooks/useUpdatePlan.ts` | Create | Mutation PUT + invalidación `['planes']`. |
| `src/features/planes/hooks/usePlanSubmit.ts` | Modify | `planId?` y `onSuccess?`; ramifica POST/PUT; omite `alumnoId`, traduce `diaId→id`; errores de edición; callback directo en éxito. |
| `src/features/planes/schemas/plan.schema.ts` | Modify | `diaId` opcional en `dias`. |
| `src/features/planes/components/plan-copy.ts` | Modify | `valoresDesdePlan` propaga `diaId` solo con `modoEdicion === true`; la copia lo omite. |
| `src/features/planes/components/PlanBuilderForm.tsx` | Modify | `initialPlan`; `defaultValues` de edición con `fechaDesde`; pasa `planId`, flags y `onSuccess: onGuardado`, sin efecto/ref de éxito. |
| `src/features/planes/components/PlanBuilderHeader.tsx` | Modify | Título dinámico «Modificar plan». |
| `src/features/planes/components/PlanBuilderMessages.tsx` | Modify | Éxito «Plan modificado correctamente». |
| `src/features/planes/components/PlanBaseFields.tsx` | Modify | Alumno deshabilitado; oculta «Copiar de» en edición. |
| `src/features/planes/components/PlanDetalleSection.tsx` | Modify | Botón «Modificar» visible cuando recibe `onModificar` y `situacion !== 'finalizado'`; sin `useCan`. |
| `src/features/alumnos/components/AlumnoFicha.tsx` | Modify | Vista `'editar'`, gate `plan:editar` antes de pasar `onModificar`, callback de vuelta. |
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
| Confundir copia vs edición (fecha, `diaId`) | Copia mantiene `fechaDesde` vacía y omite `diaId`; solo edición precarga ambos y traduce `diaId` en el PUT. |
| Fixtures de tests rotos por tipos | Ajuste mínimo de fixtures; sin tests nuevos. |

## Deuda técnica

- **Refactor de coordinación de `PlanBuilderForm`:** el componente supera el objetivo de aproximadamente 150 líneas de `AGENTS.md` y concentra inicialización, copia, bloques, días, prescripciones y coordinación de alta/edición; parte de esa complejidad es preexistente. Como refactor posterior, extraer esas responsabilidades de coordinación a hooks específicos y cohesionados, dejando `PlanBuilderForm` centrado en la composición de la interfaz. No se aborda en esta corrección para no ampliar el alcance ni el riesgo de regresión.

## Manual Verification Checklist

1. Edición exitosa: detalle vigente → «Modificar» → cambiar objetivo y reordenar días → guardar → «Plan modificado correctamente» y el detalle refleja los cambios con los mismos `id` de días.
2. Plan finalizado: `situacion === 'finalizado'` → no aparece «Modificar».
3. Sin permiso: sesión sin `plan:editar` → no aparece.
4. Alumno inactivo: ficha de alumno dado de baja → «Modificar» sí aparece para un plan asignado (RN-10 sólo prohíbe crear un plan nuevo).
5. 409 `PLAN_SOLAPADO`: editar `fechaDesde` para solapar → mensaje y datos conservados.
6. 409 `PLAN_FINALIZADO`: el backend responde finalizado → mensaje específico.
7. 400: día sin ejercicios → error por campo.
8. Red/timeout: desconectar → mensaje de reintento sin perder datos.
9. Alumno deshabilitado y «Copiar de» oculto en edición.
10. Cancelar edición → vuelve a detalle sin cambios.
11. Reintento de edición: tras guardar, volver a «Modificar» y comprobar que precarga los `id` de día y los valores persistidos.
12. Salidas bloqueadas: mientras guarda, la flecha, Cancelar, «Volver a mis alumnos» y las pestañas están deshabilitados y no cambian de vista.

## Open Questions

- Ninguna que bloquee el diseño.
