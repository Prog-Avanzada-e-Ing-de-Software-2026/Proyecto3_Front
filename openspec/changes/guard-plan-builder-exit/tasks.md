# Tareas

## 1. Cambios sin guardar en el constructor

- [x] 1.1 Probar primero y calcular los cambios sin guardar del constructor (incluida la copia) con línea base actualizada tras guardar. Cubrir salida sin cambios y salida después de guardar (Advertir antes de descartar un plan sin guardar, Considerar la copia de un plan como cambios sin guardar).
- [x] 1.2 Probar primero e incorporar el aviso al pulsar «Cancelar» o la flecha de volver, con «Seguir editando» y «Salir y descartar» (Advertir antes de descartar un plan sin guardar).

## 2. Salidas desde la ficha del alumno

- [x] 2.1 Probar primero y proteger «Volver a mis alumnos» y el cambio de pestaña cuando el constructor tiene cambios sin guardar (Advertir antes de descartar un plan sin guardar).
- [x] 2.2 Probar primero y bloquear la navegación del enrutador, incluido el atrás del navegador, con el mismo aviso; dejar pasar la navegación sin cambios y hacia `/login` (Advertir antes de descartar un plan sin guardar).

## 3. Verificación

- [x] 3.1 Correr `openspec validate guard-plan-builder-exit --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`. Registrar los resultados.

## Resultados de verificación

- `openspec validate guard-plan-builder-exit --strict`: válido.
- `yarn typecheck`: sin errores.
- `yarn lint`: sin errores; se mantienen avisos de tamaño de archivo preexistentes en PlanBuilderForm, PlanBuilderForm.test, PlanBuilderForm.copia.test, PlanBaseFields, AlumnoFicha y seguimiento.integration.test, más PeriodoForm.
- `yarn test --maxWorkers=2`: 60 archivos y 240 pruebas en verde.
- `yarn format:check`: en verde tras formatear AlumnoFicha y AlumnoFicha.test.
- Se actualizaron `mis-alumnos-historial.integration.test.tsx` y `seguimiento.integration.test.tsx` a `createMemoryRouter` para montar `AlumnoFicha` con `useBlocker`, igual que el enrutador de producción.
