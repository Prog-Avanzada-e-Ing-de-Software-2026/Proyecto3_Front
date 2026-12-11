# Tasks: Modificar un plan existente (HU 6)

## Review Workload Forecast

| Campo | Valor |
|---|---|
| Líneas de producción estimadas | 240 |
| Ajuste de fixtures estimado | 15 |
| Total estimado (rango) | 255 (240–275) |
| Riesgo de presupuesto de 400 líneas | Low |
| PRs encadenados recomendados | No |
| Estrategia de entrega | single-pr |
| Estrategia de cadena | pending |

Decision needed before apply: No
Chained PRs recommended: No
Chain strategy: pending
400-line budget risk: Low
Estimated changed lines: 255

**Rationale.** Una sola feature (`features/planes`) más una vista de `features/alumnos`: sin backend, rutas nuevas, migraciones ni navegación. Las 255 líneas cubren producción (tipos, service, hook, submit, cinco componentes del constructor, la sección de detalle y la ficha) más el ajuste mínimo de los seis fixtures tipados `PlanDetalle` que el typecheck rompe al volver obligatorios `situacion` y `dias[].id`; no incluyen tests nuevos, que la convención del equipo excluye. Queda bajo el presupuesto de 400 líneas: un único PR alcanza y no hace falta decidir estrategia de cadena antes de aplicar. El riesgo dominante es de desborde de alcance, no de tamaño —al reutilizar el constructor, una regresión del alta o de la copia la detectan la suite existente y el checklist manual.

### Unidades de trabajo sugeridas

| Unidad | Objetivo | PR | Test focalizado | Runtime harness | Límite de rollback |
|---|---|---|---|---|---|
| 1 | Modo edición completo, de tipos a ficha | PR 1 | `yarn test src/features/planes src/features/alumnos` | `yarn dev` + backend en `:3000`, checklist del `design.md` | Revertir el commit; sin migraciones ni cambios de backend |

**Requisitos**: R1 acción «Modificar» · R2 precarga · R3 envío por PUT · R4 identidad de los días · R5 errores · R6 cancelar.

## Fase 1: Tipos y contrato

> Coherencia: el alcance nombra `ModificarPlanRequest` y `design.md` §File Changes lo llama `ActualizarPlanRequest`. Reconciliado: se usa `ModificarPlanRequest` consistentemente en types.ts, service, hooks, submit y design.md.

- [x] 1.1 `src/features/planes/types.ts` — `PlanDetalle` gana `situacion: SituacionPlan` y `dias[].id: number`; agregar `ModificarPlanDia` (`id?`, `fuerza`) y `ModificarPlanRequest` (sin `alumnoId` ni `numeroPlan`). [R3, R4] Verif: `yarn typecheck`.
- [x] 1.2 Ajustar los fixtures tipados `PlanDetalle` (`situacion` + `dias[].id`) en `src/features/planes/pages/MiPlanPage.test.tsx`, `src/features/planes/components/PlanDetalleSection.test.tsx`, `src/features/planes/components/plan-copy.test.ts`, `src/features/planes/components/PlanBuilderForm.copia.test.tsx`, `src/features/entrenamientos/components/RegistroEntrenamientoForm.test.tsx` y `src/features/entrenamientos/components/RegistroEntrenamientoForm.guardado.integration.test.tsx`; sin tests nuevos. Verif: `yarn typecheck` y `yarn test` en verde.

## Fase 2: Frontera HTTP

- [x] 2.1 `src/features/planes/api/planes.service.ts` — agregar `updatePlan(planId, body)` con `api.put('/planes/${planId}', body)`. [R3] Verif: `yarn typecheck`; la petición sale por el cliente compartido `src/lib/api.ts`.
- [x] 2.2 `src/features/planes/hooks/useUpdatePlan.ts` (nuevo) — `useMutation` sobre `planesService.updatePlan` con `invalidateQueries({ queryKey: ['planes'] })` en `onSuccess`. [R3] Verif: `yarn typecheck` y `yarn lint` sin warnings nuevos.

## Fase 3: Valores del formulario

- [x] 3.1 `src/features/planes/schemas/plan.schema.ts` — sumar `diaId: z.number().int().positive().optional()` al objeto de `dias`. [R4] Verif: `yarn test src/features/planes/schemas/plan.schema.test.ts` en verde.
- [x] 3.2 `src/features/planes/components/plan-copy.ts` — `valoresDesdePlan` propaga `diaId: dia.id` únicamente cuando `opciones.modoEdicion === true`; la edición precarga `fechaDesde`, mientras la copia la deja vacía y no hereda la identidad de los días. [R2, R4] Verif: `yarn test src/features/planes/components/plan-copy.test.ts` y `src/features/planes/components/PlanBuilderForm.copia.test.tsx` en verde.

## Fase 4: Envío y errores

- [x] 4.1 `src/features/planes/hooks/usePlanSubmit.ts` — aceptar `planId?` y `onSuccess?`, ramificar POST/PUT e invocar el callback directamente tras `setRegistrado(plan)` en la rama de éxito; en edición armar `ModificarPlanRequest` sin `alumnoId` y con `id` = `diaId` (día nuevo sin `id`, día borrado no se envía). [R3, R4] Verif: `yarn typecheck`; el body no lleva `alumnoId` ni `numeroPlan`.
- [x] 4.2 `src/features/planes/hooks/usePlanSubmit.ts` — mapear 409 `PLAN_FINALIZADO`, 409 `PLAN_SOLAPADO`, 400 (por campo y root), 403, 404 y red/timeout, sin resetear el formulario. [R5] Verif: `yarn typecheck` y `yarn lint`.

## Fase 5: Constructor en modo edición

- [x] 5.1 `src/features/planes/components/PlanBuilderHeader.tsx` y `src/features/planes/components/PlanBuilderMessages.tsx` — prop de título («Modificar plan») y de éxito («Plan modificado correctamente») en edición. [R2, R3] Verif: `yarn typecheck`.
- [x] 5.2 `src/features/planes/components/PlanBaseFields.tsx` — prop `modoEdicion`: `Select` de alumno deshabilitado conservando su nombre y `CopiaOrigenField` no renderizado. [R2] Verif: `yarn typecheck`.
- [x] 5.3 `src/features/planes/components/PlanBuilderForm.tsx` — prop `initialPlan?: PlanDetalle`: `defaultValues` de edición, `planId` al `usePlanSubmit`, flags a subcomponentes y `onSuccess: onGuardado`; se elimina el efecto/ref `notificado`, conservando una única notificación por éxito y el `Alert` persistente del detalle. [R2, R3, R6] Verif: `yarn test src/features/planes/components/PlanBuilderForm.test.tsx` en verde, sin regresión del alta.

## Fase 6: Acción «Modificar» y ficha

- [x] 6.1 `src/features/planes/components/PlanDetalleSection.tsx` — prop `onModificar?: (plan: PlanDetalle) => void`; botón «Modificar» solo con `situacion !== 'finalizado'` y handler presente; el detalle compartido no evalúa permisos. [R1] Verif: `yarn test src/features/planes/components/PlanDetalleSection.test.tsx` en verde.
- [x] 6.2 `src/features/alumnos/components/AlumnoFicha.tsx` — gate `useCan('plan:editar')` (importado del barrel público `../../auth`; se crea `src/features/auth/index.ts`) más `alumno.activo` antes de pasar `onModificar`; vista `'editar'` con `initialPlan`, y vuelta a `'detalle'` al cancelar o tras éxito. [R1, R6] Verif: `yarn test src/features/alumnos` en verde.

## Fase 7: API pública de la feature

- [x] 7.1 `src/features/planes/index.ts` — exportar `useUpdatePlan` y el tipo `ModificarPlanRequest`. Verif: `yarn typecheck` y `yarn lint`.

## Fase 8: Verificación final

- [x] 8.1 Ejecutar los 10 casos del checklist manual de `openspec/changes/modify-plan/design.md` (read-only) contra `yarn dev` con el backend en `:3000`. [R1–R6] Verif: evidencia observada por caso en el cierre.
- [x] 8.2 Ejecutar `yarn typecheck && yarn lint && yarn build && yarn test` con Node 24, más `yarn format:check` (cambia markup). Verif: salida real reportada, sin warnings nuevos ni regresiones.
- [x] 8.3 Ejecutar `openspec validate modify-plan --strict` y marcar todas las casillas de `tasks.md`. Verif: salida real reportada.
