# Tareas

## 1. Acciones compartidas y vista de vigente

- [x] 1.1 Probar primero y extraer `PlanAcciones` desde `PlanDetalleSection` sin cambiar las acciones del detalle (Modificar el plan vigente desde la vista de vigente, Eliminar el plan vigente desde la vista de vigente).
- [x] 1.2 Probar primero y agregar «Modificar» y «Eliminar» a `PlanVigenteSection` solo cuando recibe los callbacks, manteniendo la vista del Alumno sin acciones (Modificar el plan vigente desde la vista de vigente, Eliminar el plan vigente desde la vista de vigente).

## 2. Integración en la ficha del alumno

- [x] 2.1 Probar primero e integrar las acciones en `AlumnoFicha`, recordando el origen de la edición para volver a la vista de vigente tras cancelar o guardar y mostrar el mensaje de éxito (Modificar el plan vigente desde la vista de vigente).
- [x] 2.2 Probar la eliminación desde la vista de vigente, incluida la confirmación, el mensaje de éxito y el conflicto por entrenamientos (Eliminar el plan vigente desde la vista de vigente).

## 3. Verificación

- [x] 3.1 Correr `openspec validate vigente-plan-actions --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`. Registrar los resultados.

## Resultados de verificación

- `openspec validate vigente-plan-actions --strict`: válido.
- `yarn typecheck`: sin errores.
- `yarn lint`: sin errores; se mantienen avisos de tamaño de archivo en archivos preexistentes y nuevos (`AlumnoFicha.tsx` y `AlumnoFicha.test.tsx` crecieron).
- `yarn test --maxWorkers=2`: 61 archivos y 249 pruebas en verde.
- `yarn format:check`: en verde tras formatear los archivos modificados.
