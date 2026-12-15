# Proposal

## Why

Los buscadores de personas actualizan los resultados con cada edición del campo. Las historias de usuario del backend indican que las búsquedas por nombre se confirman con Enter. El cambio aplica ese criterio a las nóminas y al selector de Profesores.

## What Changes

- Aplicar la búsqueda por nombre al pulsar Enter en Alumnos, Profesores, Mis alumnos y el selector de Profesores activos (HU 25, HU 30, HU 1, HU 16 y HU 23).
- Mantener los resultados actuales mientras se edita el nombre. Al confirmar, volver a la primera página y conservar el tamaño y los demás filtros. Confirmar un campo vacío quita el filtro de nombre.
- En «Nuevo alumno» y «Asignar profesor» o «Reasignar profesor», Enter en el buscador confirma la búsqueda y deja abierta la operación.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `gestion-alumnos`. Confirma con Enter el nombre de la nómina y el del selector de Profesores activos usado en alta y asignación.
- `gestion-profesores`. Confirma con Enter el nombre de la nómina.
- `planes`. Confirma con Enter el nombre del Alumno en «Mis alumnos».

## Impact

Se reutilizan `GET /api/alumnos/nomina`, `GET /api/alumnos/asignados` y `GET /api/profesores`. Las consultas siguen obteniendo del servidor las coincidencias parciales, la paginación y los estados de carga, error y vacío. El cambio no requiere endpoints nuevos.

Los requisitos base están en `manage-alumnos`, `manage-profesores` y `add-plan-builder`, pendientes de consolidación en las especificaciones principales.

## Fuera de alcance

Selector de ejercicios, reglas de coincidencia por nombre, filtros ajenos al nombre, orden de resultados y contratos de API.
