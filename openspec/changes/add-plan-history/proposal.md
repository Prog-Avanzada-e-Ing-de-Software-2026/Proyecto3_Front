# Proposal

> **Implementación actual:** el flujo del profesor se renderiza dentro de `Mis alumnos`. No existen las rutas `/planes*` ni `/historial/:alumnoId`; las referencias a páginas y rutas de este documento describen el diseño original y quedaron reemplazadas por la ficha del alumno.

## Why

La HU 3 y la HU 4 exigen que el alumno consulte su plan vigente y sus planes anteriores, y que el profesor consulte el historial de un alumno asignado. El backend ya expone `GET /api/planes` y `GET /api/planes/:planId` con la situación y el detalle, pero el frontend todavía no muestra esas vistas.

## What Changes

- Agregar «Mi plan» para el alumno con dos pestañas: «Vigente» y «Historial de planes».
- Mostrar el plan vigente con su detalle y, en el historial, los planes con número, objetivo, fechas, profesor autor, semanas, días y situación.
- Abrir el detalle de cualquier plan del historial dentro de la misma vista.
- Mantener el historial del alumno asignado dentro de su ficha en «Mis alumnos».
- Cubrir carga, vacío, error y paginación.

## Capabilities

### New Capabilities

- `planes-historial`: consulta del historial de planes de un alumno asignado, con situación, autor y detalle inline.

### Modified Capabilities

Ninguna. El alta y el listado general no cambian.

## Impact

- **Rutas:** `/mi-plan` para el alumno y el historial dentro de `/mis-alumnos` para el profesor; no hay ruta `/historial/:alumnoId` para planes. `/historial` sigue siendo el historial de entrenamientos del alumno.
- **Feature `planes`:** tipos con `profesor`/`situacion`, `usePlanes` con `alumnoId`, `PlanHistorialCard`, `PlanHistorialSection`, `PlanDetalleSection` y `AlumnoFicha`.
- **Endpoints:** `GET /api/planes?alumnoId=` y `GET /api/planes/:planId`.
- **Navegación:** el profesor llega desde «Mis alumnos»; no se agrega un destino nuevo.
- **Sin backend, migraciones ni dependencias nuevas.**

## Fuera de alcance

- Historial de entrenamientos: sigue en `/historial` y no forma parte de este cambio.
- Copia desde el historial: se resuelve en el constructor con un select de planes visibles.
