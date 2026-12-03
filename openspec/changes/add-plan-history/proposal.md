# Proposal

## Why

La HU 4 exige consultar el historial de planes de un alumno: el alumno el propio y el profesor el de un alumno asignado. El backend ya expone `GET /api/planes?alumnoId=` con el profesor autor, la situación y el detalle por plan, pero el frontend todavía no tiene la pantalla.

## What Changes

- Agregar `/historial` para que el alumno vea su historial y `/historial/:alumnoId` para que el profesor vea el de un alumno asignado.
- Mostrar cada plan con número, objetivo, fechas, profesor autor, semanas, días y situación (`finalizado`, `vigente`, `futuro`), con «Ver plan» al detalle existente.
- Agregar «Ver historial» a cada alumno del listado de «Mis alumnos», con el nombre del alumno como contexto.
- Cubrir carga, vacío, error, paginación y permisos (`plan:consultar`).
- Mantener «Copiar» fuera de esta pantalla: la copia se implementará como flujo del cliente en el cambio siguiente.

## Capabilities

### New Capabilities

- `planes-historial`: consulta del historial de planes del alumno titular o de un alumno asignado al profesor, con situación, autor y detalle.

### Modified Capabilities

Ninguna. El listado general P-04 y el alta no cambian.

## Impact

- **Rutas:** `/historial` (alumno) y `/historial/:alumnoId` (profesor).
- **Feature `planes`:** tipos con `profesor`/`situacion`, método de servicio y hook con `alumnoId`, tarjeta de historial y página.
- **Endpoints:** `GET /api/planes?alumnoId=` y `GET /api/planes/:planId`.
- **Navegación:** el alumno reutiliza «Historial»; el profesor llega desde «Mis alumnos».
- **Sin backend, migraciones ni dependencias nuevas.**

## Fuera de alcance

- Copia de plan, edición y eliminación.
- Filtros por rango de fechas o por situación.
- Pantalla de historial del alumno para el profesor desde otra ruta distinta de «Mis alumnos».
