# Proposal: show-alumno-status-badge

## Why

En «Mis alumnos» las cards solo muestran una etiqueta para los alumnos inactivos; los activos no tienen ninguna marca de estado. El profesor necesita distinguir de un vistazo qué alumnos están activos o inactivos, incluso con «Mostrar inactivos» activado.

## What Changes

- Mostrar un badge de estado en cada card de alumno de «Mis alumnos»: `Activo` para alumnos activos e `Inactivo` para alumnos inactivos o dados de baja.
- Conservar el estilo actual de las cards y los badges compartidos, usando el acento lima para el estado activo y el estilo secundario/outline para el inactivo.
- Mantener sin cambios el resto de la card: nombre, observaciones y acceso a la ficha.

### Fuera de alcance

- Cambios en el endpoint de alumnos asignados, permisos o filtros de búsqueda.
- La tabla de nómina de Administrador, la ficha del alumno u otras pantallas.
- Nuevos estados de dominio distintos de activo/inactivo que expone el contrato actual (`activo: boolean`).

## Capabilities

### New Capabilities

- `mis-alumnos-estado`: indicación visual del estado activo o inactivo en cada card del listado «Mis alumnos».

### Modified Capabilities

Ninguna: el filtrado y la regla de que los inactivos no pueden recibir planes nuevos no cambian.

## Impact

- **Código:** `src/features/alumnos/components/AlumnoRows.tsx`.
- **Pruebas:** `src/features/alumnos/pages/MisAlumnosPage.test.tsx`.
- **Contratos y API:** sin cambios; se usa `AlumnoAsignado.activo`.
- **Dependencias:** ninguna; se reutiliza `Badge`.
