# Design: preserve-alumno-on-plan-copy

## Contexto

`valoresDesdePlan` construye los valores del formulario desde un `PlanDetalle` y siempre asigna `alumnoId: plan.alumno.id`. `usePlanCopia` hace `form.reset(valoresDesdePlan(consulta.data))`, por lo que la copia reemplaza el destinatario elegido en el constructor. En edición ese valor es correcto porque el plan pertenece a ese alumno.

## Decisión

- Hacer `alumnoId` obligatorio en las opciones de `valoresDesdePlan`: la función copia objetivo, bloques, días, prescripciones, comentario y fecha, pero nunca lee `plan.alumno`.
- En `usePlanCopia`, al aplicar la copia, pasar `alumnoId: form.getValues('alumnoId')` para preservar el alumno actual del formulario.
- En la edición de `PlanBuilderForm`, pasar explícitamente `alumnoId: initialPlan.alumno.id`.

## Alternativas descartadas

- **Asignar `alumnoId` después del `reset`:** requiere otro efecto o re-render y puede competir con el reset del formulario.
- **Guardar el alumno antes de elegir el plan y restaurarlo desde el header:** duplica estado que ya vive en react-hook-form y deja el bug latente en otros llamadores de `valoresDesdePlan`.

## Archivos afectados

- `src/features/planes/components/plan-copy.ts`
- `src/features/planes/hooks/usePlanCopia.ts`
- `src/features/planes/components/plan-copy.test.ts`
- `src/features/planes/components/PlanBuilderForm.copia.test.tsx`

## Riesgos

- **Pérdida del alumno en modo edición:** se cubre verificando que la edición conserva el alumno del plan y que la copia conserva el del formulario.
- **Alumno cambiado durante la carga de la copia:** `form.getValues('alumnoId')` se lee al aplicar el detalle, por lo que respeta el último valor seleccionado.

## Estrategia de pruebas

Prueba unitaria de `valoresDesdePlan` con `alumnoId` explícito y sin él; prueba de integración del constructor que copia un plan de otro alumno y verifica que el alta se envía con el alumno seleccionado. Se ejecutan `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test` y `yarn build`.
