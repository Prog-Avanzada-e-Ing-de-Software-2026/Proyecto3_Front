# Design: Fecha de fin en el constructor y redirección tras registrar

## Technical Approach

Se agrega una función pura `calcularFechaHasta(fechaDesde, cantidadSemanas)` en las utilidades de planes, con la misma aritmética UTC inclusiva del backend. `PlanBaseFields` observa `fechaDesde` y `cantidadSemanas` con `useWatch` y muestra un campo de solo lectura «Fecha hasta». `usePlanSubmit` pasa el `PlanDetalle` registrado a `onSuccess`; `PlanBuilderForm` lo reenvía por `onGuardado`. `AlumnoFicha` usa ese callback en el alta para avisar a `MisAlumnosPage`, que cierra la ficha y muestra el mensaje de éxito en el listado. La edición conserva su flujo actual hacia detalle/vigente.

## Architecture Decisions

| # | Decisión | Alternativas | Elección y razón |
|---|----------|--------------|------------------|
| 1 | Calcular la fecha de fin en el frontend con la fórmula del backend | (a) endpoint de cálculo; (b) dejar solo la fecha del detalle | No hay endpoint de cálculo y el dato depende solo de dos campos; replicar la fórmula documentada del backend evita una llamada extra y cumple el CA durante el alta. |
| 2 | `onGuardado` recibe el `PlanDetalle` registrado | (a) construir el mensaje en el constructor; (b) evento global | El plan ya viene en la respuesta del `POST`; pasarlo hacia arriba permite que `MisAlumnosPage` muestre número y alumno reales, incluso si el selector cambió antes de guardar. |
| 3 | Mensaje de éxito en `MisAlumnosPage` | (a) mantener el mensaje en el constructor; (b) toast global | El listado es el destino natural tras registrar; cierra la ficha y elimina el enlace que apuntaba a la misma ruta. |
| 4 | Quitar el enlace «Volver a mis alumnos» de `PlanBuilderMessages` | (a) convertirlo en botón que cierre la ficha | En la aplicación el constructor se desmonta al guardar con éxito; el enlace queda inalcanzable. Se simplifica el mensaje para no conservar una acción rota. |
| 5 | Validación de fecha con esquema de alta y esquema de edición que conserva la fecha original | (a) validar siempre contra hoy; (b) validar solo en el componente | Un único esquema bloquearía la edición de planes vigentes iniciados antes de hoy. El esquema de edición recibe la fecha original y solo la exceptúa a ella. |
| 6 | `PlanBuilderForm` informa el alumno seleccionado a `AlumnoFicha` | (a) mover el selector a la ficha; (b) dejar el encabezado fijo | `AlumnoFicha` muestra el alumno seleccionado en el encabezado mientras se crea el plan, sin cambiar el resto de las pestañas. |

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `src/features/planes/components/plan-format.ts` | Modify | `calcularFechaHasta` con validación de formato y aritmética UTC. |
| `src/features/planes/components/PlanBaseFields.tsx` | Modify | Campo «Fecha hasta» de solo lectura calculado en vivo y encabezado actualizado al cambiar el alumno. |
| `src/features/planes/schemas/plan.schema.ts` | Modify | Fecha de inicio no anterior a hoy; la edición permite conservar la fecha original. |
| `src/features/planes/components/PlanBaseFields.tsx` | Modify | `min` del input de fecha de inicio igual a la fecha local de hoy para bloquear días anteriores en el calendario. |
| `src/features/planes/hooks/usePlanSubmit.ts` | Modify | `onSuccess` recibe el `PlanDetalle` guardado. |
| `src/features/planes/components/PlanBuilderForm.tsx` | Modify | `onGuardado` recibe el plan; sin cambios de contrato para edición. |
| `src/features/planes/components/PlanBuilderMessages.tsx` | Modify | Quita el enlace inoperante del mensaje de éxito. |
| `src/features/alumnos/components/AlumnoFicha.tsx` | Modify | Pasa el alta exitosa a `onPlanRegistrado`. |
| `src/features/alumnos/pages/MisAlumnosPage.tsx` | Modify | Cierra la ficha y muestra el mensaje de éxito en el listado. |
| `src/features/planes/components/PlanBuilderForm.test.tsx` | Modify | Pruebas de fecha de fin y callback con el plan. |
| `src/features/planes/components/plan-format.test.ts` | Create | Pruebas unitarias del cálculo inclusivo y de fechas inválidas. |
| `src/features/alumnos/components/AlumnoFicha.test.tsx` | Modify | Pruebas de alta exitosa y redirección al listado. |
| `src/features/alumnos/pages/MisAlumnosPage.test.tsx` | Modify | Prueba del mensaje de éxito en el listado. |

## Testing Strategy

- RED/GREEN con Vitest + Testing Library: fecha de fin calculada (formulario y función pura), callback de alta con el plan, mensaje de éxito en `MisAlumnosPage` y cierre de la ficha.
- Al cierre: `openspec validate plan-registration-feedback --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`.

## Risks

| Riesgo | Mitigación |
|--------|------------|
| Diferencia de zona horaria al calcular la fecha | Se usa `Date.UTC` y `toISOString().slice(0, 10)` igual que el backend, con pruebas de cruce de mes y año. |
| Perder el mensaje de éxito en edición | La edición conserva su callback y vuelve a detalle/vigente como hoy. |
| Regresión en tests que esperaban el mensaje dentro del constructor | Las pruebas de `PlanBuilderForm` siguen viendo el estado `registrado`; el redireccionamiento se prueba en `AlumnoFicha`/`MisAlumnosPage`. |
