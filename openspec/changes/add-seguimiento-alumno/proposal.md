# Proposal

## Why

Las HU 11–13 permiten al alumno y a su profesor asignado consultar constancia y progreso a partir de entrenamientos finalizados.

## What Changes

Completar Seguimiento en las dos vistas con asistencias por período, récord histórico y evolución por ejercicio. Ofrecer lista y gráfico para las series temporales. En evolución, identificar el intervalo en el tooltip de cada punto agrupado y mostrar las mejores series de los entrenamientos extremos (HU 13, RN-42).

## Capabilities

El refinamiento aprobado agrega fechas completas en el tooltip de asistencias, sin separadores de años, y botones de información para explicar récord, evolución y la selección de la mejor serie (RN-41 y RN-42).

### New Capabilities

- `seguimiento` — Consultar al alumno titular o asignado según RN-34, RN-35 y RN-40–42.

### Modified Capabilities

Ninguna.

## Impact

Consumir GET de asistencias, record y evolucion bajo /api/seguimiento, documentados en el diseño. Incorporar Recharts. Si el servicio falla, mostrar el estado de error de la consulta.

## Fuera de alcance

Cambios en el backend, edición de entrenamientos, reportes para administradores y exportaciones.
