# Proposal

## Why

El Administrador necesita consultar y gestionar la nómina de profesores desde una sola pantalla.

## What Changes

- Nómina con búsqueda, filtro de estado y paginación (HU 30).
- Formulario compartido de alta y modificación (HU 17 y 19, RN-25 y RN-32 a RN-33).
- Confirmación de baja y reactivación según el estado del profesor (HU 21 y 31, RN-27 y RN-34).

## Capabilities

### New Capabilities

- `gestion-profesores`: consulta y gestión del ciclo de alta, edición, baja y reactivación de profesores.

### Modified Capabilities

Ninguna.

## Impact

Se habilita `/profesores` y se consumen GET y POST /api/profesores, PUT y DELETE /api/profesores/{id}, y POST /api/profesores/{id}/reactivar. La nómina y el aviso de baja muestran la cantidad de alumnos activos asignados devuelta por la API.

## Fuera de alcance

Gestión de asignaciones y cambios de permisos desde la interfaz.
