# Propuesta

## Why

Los inputs nativos `type="date"` muestran el formato según el navegador y no permiten garantizar `dd/mm/yyyy` en el frontend. El equipo necesita que las fechas de los formularios se vean siempre en formato argentino de día, mes y año.

## What Changes

- Reemplazar los inputs nativos de fecha visibles (Fecha desde y Fecha hasta del plan; Fecha de nacimiento de alumnos y profesores) por el control de texto `dd/mm/aaaa` que abre el calendario al hacer clic sobre el campo, ya usado en los filtros de rango de fechas.
- Convertir `dd/mm/aaaa` a ISO (`YYYY-MM-DD`) al validar/enviar y mostrar en `dd/mm/aaaa` los valores precargados en edición.
- Conservar las restricciones de calendario: fecha del plan no anterior a hoy y nacimiento no posterior a hoy.
- Mantener sin cambios los inputs `datetime-local` de fecha y hora de ingreso.

## Capabilities

### New Capabilities

- `formato-fechas-formularios`: presentación y edición de fechas de calendario en formularios con formato visible `dd/mm/yyyy` y contrato ISO.

### Modified Capabilities

Ninguna.

## Impact

Afecta `FechaInput`, `PlanBaseFields`, `PlanBaseForm`/esquema de plan, `AlumnoDatosFields`/`AlumnoForm`, `ProfesorDatosFields`/`ProfesorForm` y utilidades/esquemas compartidos de fechas. No cambia contratos de API ni backend: los envíos siguen usando fechas ISO.

## Fuera de alcance

- Cambiar el formato de visualización de fechas en tablas, detalles, gráficos o listados.
- Reemplazar inputs `datetime-local` de fecha y hora de ingreso.
- Cambios en backend o contratos de API.
