# Proposal: preserve-alumno-on-plan-copy

## Why

Al copiar un plan propio, el constructor precarga el detalle del origen con `valoresDesdePlan` y reemplaza el `alumnoId` del formulario con el alumno del plan copiado. Si el profesor abrió el constructor para otro alumno, el formulario cambia de destinatario sin avisar y el alta se guarda para el alumno equivocado. La HU 1 exige que el alumno elegido en el constructor sea el destinatario del plan.

## What Changes

- Al precargar la estructura de un plan copiado, conservar el `alumnoId` actualmente seleccionado en el formulario en lugar de tomar el alumno del plan de origen.
- Mantener sin cambios la copia de objetivo, movilidad, core, días, prescripciones y comentario, y dejar vacía la fecha de inicio.
- En modo edición seguir usando el alumno del plan que se edita.

### Fuera de alcance

- Cambios en el listado de planes propios que ofrece «Copiar de».
- Cambios en contratos HTTP, esquemas Zod, validaciones o payload del alta.
- Cambios en el comportamiento de «Empezar desde cero» o del cambio manual de alumno.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `planes-copia`: la precarga del plan de origen debe conservar el alumno destinatario seleccionado en el constructor (HU 1, RN-13).

## Impact

- **Código:** `src/features/planes/components/plan-copy.ts` y `src/features/planes/hooks/usePlanCopia.ts`.
- **Pruebas:** `plan-copy.test.ts` y `PlanBuilderForm.copia.test.tsx`.
- **Contratos y API:** sin cambios; la copia sigue siendo un `POST /api/planes` normal para el alumno del formulario.
- **Dependencias:** ninguna.
