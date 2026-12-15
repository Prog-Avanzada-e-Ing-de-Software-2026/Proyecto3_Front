# Tareas

## 1. Fecha de fin en el constructor

- [x] 1.1 Probar primero la función de cálculo con rango inclusivo, cambio de duración y fecha inválida, e incorporarla a las utilidades de planes (Mostrar la fecha de fin calculada en el constructor).
- [x] 1.2 Probar primero y mostrar «Fecha hasta» en vivo en `PlanBaseFields`, actualizada al cambiar fecha de inicio o duración (Mostrar la fecha de fin calculada en el constructor).

## 1.bis Fecha pasada y encabezado del alumno

- [x] 1.3 Probar primero que el calendario y la validación permitan fechas de inicio anteriores a hoy (Permitir fechas de inicio pasadas).
- [x] 1.4 Probar primero y actualizar el nombre del alumno en el encabezado de la ficha al cambiarlo en el selector del constructor (Actualizar el nombre del alumno en el constructor).

## 2. Redirección y mensaje de éxito

- [x] 2.1 Probar primero y propagar el `PlanDetalle` guardado desde `usePlanSubmit`/`PlanBuilderForm` hasta `AlumnoFicha` en el alta (Redirigir a «Mis alumnos» al registrar un plan).
- [x] 2.2 Probar primero y cerrar la ficha para mostrar el mensaje de éxito en `MisAlumnosPage`, quitando el enlace inoperante del constructor (Redirigir a «Mis alumnos» al registrar un plan).

## 3. Verificación

- [x] 3.1 Correr `openspec validate plan-registration-feedback --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`. Registrar los resultados.

## Resultados de verificación

- `openspec validate plan-registration-feedback --strict`: válido.
- `yarn typecheck`: sin errores.
- `yarn lint`: sin errores; se mantienen avisos de `max-lines` en archivos preexistentes y en los que crecieron (`PlanBaseFields`, `AlumnoFicha`, `MisAlumnosPage.test`, `PlanBuilderForm.test`, `AlumnoFicha.test`).
- `yarn test --maxWorkers=2`: 62 archivos y 259 pruebas en verde (verificado nuevamente tras quitar el bloqueo de fechas pasadas).
- `yarn format:check`: en verde.
