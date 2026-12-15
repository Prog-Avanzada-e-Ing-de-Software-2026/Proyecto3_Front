# Design: Acciones de edición y eliminación en la vista de vigente

## Technical Approach

Extraer las acciones «Modificar» y «Eliminar» de `PlanDetalleSection` a un componente compartido de la capacidad de planes (`PlanAcciones`), que conserva la confirmación de eliminación y el mapeo de errores. `PlanVigenteSection` recibe los mismos callbacks opcionales (`onModificar`, `onEliminado`) y renderiza `PlanAcciones` cuando corresponde. `AlumnoFicha` pasa los callbacks en la vista de vigente igual que en el detalle y recuerda el origen de la edición para volver a la vista correcta y mostrar el mensaje correspondiente. `MiPlanPage` no pasa callbacks, por lo que sigue en solo lectura.

## Architecture Decisions

| # | Decisión | Alternativas | Elección y razón |
|---|----------|--------------|------------------|
| 1 | Extraer `PlanAcciones` compartido | (a) duplicar botones y `ConfirmationDialog` en `PlanVigenteSection`; (b) renderizar `PlanDetalleSection` dentro de la vista de vigente | Compartir evita duplicar el borrado, sus mensajes de error y la confirmación. Reutilizar `PlanDetalleSection` haría una segunda consulta del mismo plan y perdería el estado de vigente. |
| 2 | `PlanVigenteSection` recibe callbacks opcionales | (a) leer permisos dentro del componente; (b) estado global | El contenedor `AlumnoFicha` ya decide permisos y navegación; el componente presentacional solo reacciona a los handlers recibidos, igual que `PlanDetalleSection`. `MiPlanPage` no los pasa y queda en solo lectura. |
| 3 | `AlumnoFicha` recuerda el origen de la edición (`detalle` o `vigente`) | (a) vista `'editar'` vuelve siempre a `'detalle'`; (b) ruta nueva | Al cancelar o guardar una edición iniciada en vigente, vuelve a la vista de vigente; desde el detalle mantiene el comportamiento actual. En éxito desde vigente muestra «Plan modificado correctamente» en el alert de la vista. |
| 4 | Eliminación reutiliza `eliminarPlan` | (a) callback separado por origen | `eliminarPlan` ya vuelve a la vista de vigente/historial y muestra «El plan fue eliminado correctamente»; sirve para ambos orígenes. |

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `src/features/planes/components/PlanAcciones.tsx` | Create | Botones «Modificar»/«Eliminar», diálogo de confirmación y mapeo de errores de borrado. |
| `src/features/planes/components/PlanDetalleSection.tsx` | Modify | Usa `PlanAcciones` y conserva el resto del detalle. |
| `src/features/planes/components/PlanVigenteSection.tsx` | Modify | Acepta `onModificar`/`onEliminado` y muestra `PlanAcciones`. |
| `src/features/alumnos/components/AlumnoFicha.tsx` | Modify | Pasa acciones a la vista de vigente y recuerda el origen de la edición. |
| `src/features/planes/components/PlanVigenteSection.test.tsx` | Create | Pruebas de visibilidad, modificación y eliminación con confirmación. |
| `src/features/alumnos/components/AlumnoFicha.test.tsx` | Modify | Pruebas del recorrido modificar/eliminar desde la vista de vigente. |
| `src/features/planes/pages/MiPlanPage.test.tsx` | Modify | Verifica que el Alumno no ve acciones en su plan vigente. |

## Testing Strategy

- RED/GREEN con Vitest + Testing Library por comportamiento observable (botones, diálogo de confirmación, mensajes y llamadas a hooks).
- Al cierre: `openspec validate vigente-plan-actions --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`.

## Risks

| Riesgo | Mitigación |
|--------|------------|
| Regresión en las acciones del detalle del historial | `PlanDetalleSection` conserva el mismo markup y comportamiento mediante `PlanAcciones`; cubierto por pruebas existentes y nuevas. |
| Volver a la vista incorrecta tras editar | Se registra el origen de la edición y se cubren ambos recorridos en `AlumnoFicha.test.tsx`. |
| Mostrar acciones al Alumno | `PlanVigenteSection` sin callbacks no renderiza acciones; se cubre en `MiPlanPage.test.tsx` y `PlanVigenteSection.test.tsx`. |
