# Propuesta

## Why

Al registrar un plan faltan dos comportamientos esperados por la revisión de HU 1: el constructor no muestra la fecha de fin calculada (CA de HU 1) y, tras guardar un alta, la ficha sigue abierta con un mensaje de éxito cuyo enlace «Volver a mis alumnos» no funciona porque `/mis-alumnos` es la misma ruta. Además, si se cambia el alumno después de guardar, el mensaje muestra el nombre nuevo.

## What Changes

- Mostrar en el constructor la fecha de fin calculada a partir de la fecha de inicio y la cantidad de semanas, con la misma fórmula inclusiva del backend (HU 1).
- Al registrar un plan con éxito, volver al listado «Mis alumnos» y mostrar allí el mensaje de éxito con el número de plan y el alumno (HU 1).
- Rechazar fechas de inicio anteriores a hoy en el alta de un plan; al modificar un plan se permite conservar su fecha original (HU 1).
- Actualizar el nombre del alumno en el encabezado de la ficha cuando se cambia el destinatario en el selector del constructor (HU 1).
- Quitar del constructor el enlace «Volver a mis alumnos» que no cambiaba de vista.
- Mantener el comportamiento actual al modificar un plan (volver al detalle o a la vista de vigente).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `planes`: agrega la fecha de fin calculada en el constructor y la redirección a «Mis alumnos» con mensaje de éxito tras el alta.

## Impact

Afecta `PlanBaseFields`, utilidades de fechas de planes, `PlanBuilderForm`, `PlanBuilderMessages`, `usePlanSubmit`, `AlumnoFicha` y `MisAlumnosPage`, con sus pruebas. No cambia contratos del backend ni endpoints: sigue usando `POST /api/planes` y `PUT /api/planes/:planId`.

## Decisiones y fuera de alcance

- **Fechas de inicio pasadas:** se rechazan en el alta con un mensaje de validación. En la modificación se permite conservar la fecha original del plan para no bloquear la edición de planes vigentes o históricos; cambiar a otra fecha pasada también se rechaza.
- **Fecha de registro y profesor durante la creación:** no se muestran en el constructor porque la fecha de registro se asigna al guardar y el nombre del profesor no forma parte del contrato de alta consumido. Se muestran en historial y detalle.
- **Selector de alumno en la ficha:** se mantiene el comportamiento actual de HU 1 y el encabezado de la ficha refleja el alumno seleccionado mientras se crea el plan.
- No se modifica el backend ni el contrato de la API; la validación de fecha es de interfaz.
