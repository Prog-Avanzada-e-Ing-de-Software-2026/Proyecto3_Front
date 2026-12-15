# Propuesta

## Why

En la ficha del alumno, la vista de plan vigente solo permite consultar el detalle. Para modificar o eliminar el plan vigente, el Profesor debe ir al historial, abrir el plan y recién ahí usar las acciones. Ofrecerlas directamente en la vista de vigente ahorra ese recorrido sin cambiar las reglas de edición ni de eliminación.

## What Changes

- Mostrar «Modificar» y «Eliminar» en la vista de plan vigente de la ficha del Profesor, con las mismas condiciones, confirmaciones y mensajes que en el detalle del historial (HU 6, HU 7, RN-12, RN-14, RN-15, RN-34).
- Al modificar desde la vista de vigente, volver a esa vista tras guardar o cancelar, con el mensaje «Plan modificado correctamente» cuando corresponde.
- Al eliminar desde la vista de vigente, confirmar, refrescar la vista y mostrar «El plan fue eliminado correctamente».
- Mantener la vista del Alumno en solo lectura, sin acciones.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `planes-edicion`: agrega la acción «Modificar» en la vista de plan vigente de la ficha del Profesor.
- `planes-eliminacion`: agrega la acción «Eliminar» en la vista de plan vigente de la ficha del Profesor.

## Impact

Afecta `PlanVigenteSection`, `PlanDetalleSection` (acciones compartidas), `AlumnoFicha` y los tests de la feature. Reutiliza los endpoints existentes `PUT /api/planes/:planId` y `DELETE /api/planes/:planId`; no hay cambios de contrato, backend ni datos.

## Fuera de alcance

- Cambiar las reglas de edición o eliminación existentes.
- Agregar acciones en la vista del Alumno (`MiPlanPage`).
- Modificar el historial o la navegación de la ficha.
