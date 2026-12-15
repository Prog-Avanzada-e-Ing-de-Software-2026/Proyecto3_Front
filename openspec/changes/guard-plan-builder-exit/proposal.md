# Propuesta

## Why

Al crear o modificar un plan desde la ficha del alumno se pueden cargar datos y salir sin confirmación por «Volver», «Cancelar», un cambio de pestaña o el atrás del navegador, perdiendo lo armado. El registro de entrenamientos ya advierte antes de descartar un borrador; el constructor de planes no.

## What Changes

- Advertir antes de salir del constructor de plan (alta y edición) cuando haya cambios sin guardar, ofreciendo «Seguir editando» o «Salir y descartar» (HU 1, HU 6).
- Cubrir las salidas internas de la ficha (botón «Volver a mis alumnos», cambio de pestaña, «Cancelar» y la flecha de volver del constructor) y la navegación del enrutador, incluido el atrás del navegador.
- No advertir si el formulario no tiene cambios, si el guardado está en curso ni después de un alta o modificación exitosa.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `planes`: agrega la protección de cambios sin guardar al salir del constructor de plan.

## Impact

Afecta `PlanBuilderForm`, `PlanBuilderHeader`, `AlumnoFicha` y un diálogo de confirmación reutilizable de la capacidad de planes. No cambia contratos del backend ni agrega endpoints: el alta (`POST /api/planes`) y la modificación (`PUT /api/planes/:planId`) se mantienen igual. No requiere cambios de datos.

## Fuera de alcance

- Avisar al cerrar o recargar la pestaña del navegador.
- Cambiar el comportamiento del constructor de entrenamientos.
- Modificar o eliminar el plan desde la vista de vigente (se propone como cambio aparte).
- Persistir borradores en el servidor o en el navegador.
