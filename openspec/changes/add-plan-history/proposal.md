# Proposal

> **Implementación actual:** el flujo del profesor se renderiza dentro de `Mis alumnos`. No existen las rutas `/planes*` ni `/historial/:alumnoId`; las referencias a páginas y rutas de este documento describen el diseño original y quedaron reemplazadas por la ficha del alumno.

## Why

La HU 4 exige que el profesor consulte el historial de planes de un alumno asignado. El backend ya expone `GET /api/planes?alumnoId=` con el profesor autor, la situación y el detalle por plan, pero el frontend todavía no muestra ese historial dentro de `Mis alumnos`.

## What Changes

- Mostrar el historial del alumno asignado dentro de su ficha, con número, objetivo, fechas, profesor autor, semanas, días y situación (`finalizado`, `vigente`, `futuro`).
- Abrir el detalle de cualquier plan del historial dentro de la misma ficha.
- Agregar «Ver planes» a cada alumno de «Mis alumnos».
- Cubrir carga, vacío, error y paginación.

## Capabilities

### New Capabilities

- `planes-historial`: consulta del historial de planes de un alumno asignado, con situación, autor y detalle inline.

### Modified Capabilities

Ninguna. El alta y el listado general no cambian.

## Impact

- **Rutas:** el historial vive dentro de `/mis-alumnos`; no hay ruta `/historial/:alumnoId` para planes. `/historial` sigue siendo el historial de entrenamientos del alumno.
- **Feature `planes`:** tipos con `profesor`/`situacion`, `usePlanes` con `alumnoId`, `PlanHistorialCard`, `PlanHistorialSection`, `PlanDetalleSection` y `AlumnoFicha`.
- **Endpoints:** `GET /api/planes?alumnoId=` y `GET /api/planes/:planId`.
- **Navegación:** el profesor llega desde «Mis alumnos»; no se agrega un destino nuevo.
- **Sin backend, migraciones ni dependencias nuevas.**

## Fuera de alcance

- Historial propio del alumno y pantalla «Mi plan»: quedan para un cambio posterior.
- Copia desde el historial: se resuelve en el constructor con un select de planes propios.
