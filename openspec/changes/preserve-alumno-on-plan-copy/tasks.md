# Tasks

## 1. Preservar el alumno

- [x] 1.1 Hacer que `valoresDesdePlan` reciba obligatoriamente un `alumnoId` y no lea `plan.alumno`; verificar con prueba unitaria que usa el alumno indicado y no el del plan de origen.
- [x] 1.2 Pasar el `alumnoId` actual del formulario desde `usePlanCopia` al resetear con el detalle de la copia y el del plan en modo edición; verificar con prueba de integración que al elegir otro alumno y copiar un plan de un tercero, la configuración conserva el nombre elegido y el alta se envía a ese alumno.

## 2. Verificación

- [x] 2.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test` y `yarn build`; registrar cada resultado real.
- [x] 2.2 Validar con `openspec validate preserve-alumno-on-plan-copy --strict` y revisar el diff completo.

## Workflow follow-up

- Commit sugerido: `fix(plans): keep selected student when copying a plan` con `Refs: openspec/changes/preserve-alumno-on-plan-copy`.
- No hacer push, abrir PR ni archivar sin autorización explícita.
