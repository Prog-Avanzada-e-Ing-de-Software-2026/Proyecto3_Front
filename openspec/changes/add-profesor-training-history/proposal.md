# Propuesta

## Why

La ficha de Mis alumnos ya permite seleccionar a un Alumno asignado y muestra una pestaña «Entrenamientos». Conectar esa pestaña al historial existente completa la consulta del Profesor de la HU 9.

## What Changes

- Permitir al Profesor con permiso de consulta abrir «Ver ficha» → «Entrenamientos» para cualquier Alumno asignado, incluso si está dado de baja (HU 9, RN-34 y RN-35).
- Reutilizar el listado con fecha y plan, paginación inicial de 10, filtro de fechas y detalle con comentario, ejercicios, series y fotos disponibles (HU 9, RN-35 y RN-39).
- Informar los estados de carga, vacío, error y acceso denegado (HU 9, RN-34 y RN-35).

## Capabilities

### New Capabilities

### Modified Capabilities

- `historial-entrenamientos` — Agrega la consulta desde la ficha del Profesor a la capacidad introducida en `add-alumno-training-history`.

## Impact

La ficha consume `GET /api/entrenamientos/historial/:alumnoId` y `GET /api/entrenamientos/:entrenamientoId`, que ya usa la tabla del Alumno. El backend comprueba el permiso `entrenamiento:consultar`, la asignación vigente y el estado del titular. Se usarán los contratos existentes.

## Fuera de alcance

Registro o edición de entrenamientos, consulta de última carga para el Profesor, cambios de permisos en el backend y modificaciones de la pestaña Seguimiento.
