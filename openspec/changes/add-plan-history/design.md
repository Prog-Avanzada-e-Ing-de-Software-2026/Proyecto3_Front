# Design

## Context

Ver `proposal.md`. El backend devuelve `GET /api/planes?alumnoId=` con `profesor` y `situacion`, y `GET /api/planes/:planId` para el detalle. El frontend ya tiene `planes.service.ts`, `usePlanes`, la tarjeta P-04, el detalle y el listado de alumnos asignados.

## Goals / Non-Goals

**Objetivo:** entregar el historial del alumno y del profesor con situación, autor y detalle.

**Fuera de alcance:** copia, edición, eliminación y filtros.

## Decisions

### D1. Rutas y navegación

- `/historial` (rol Alumno) monta el historial propio; ya existe en `navigation.ts`.
- `/historial/:alumnoId` (rol Profesor y `plan:consultar`) monta el historial del alumno; se llega desde «Ver historial» en «Mis alumnos».
- Ambas rutas cuelgan de `RequireAuth` y `RequirePermission plan:consultar`. La ruta del profesor además de `RequireRole`.
- `AlumnoList` suma el enlace «Ver historial» con `state: { alumno }`.

### D2. Contrato y estado del servidor

`PlanListado` suma `profesor: { id, nombre }` y `situacion: 'finalizado' | 'vigente' | 'futuro'`. `planesService.getPlanes` acepta `alumnoId?`; `usePlanes` lo incluye en la clave `['planes', 'listado', { alumnoId, page, limit }]`. El detalle sigue usando `usePlanById`.

No se copia la respuesta a `useState`: TanStack Query es la fuente.

### D3. Tarjeta de historial

`PlanHistorialCard` reutiliza el formato de fechas de `plan-format.ts` y muestra:
- «Plan #N · Objetivo» y un `Badge` con la situación (`Vigente` con el acento, `Futuro` secundario, `Finalizado` outline);
- «Alumno: …», «Profesor: …», el período y «N semanas · M días»;
- «Ver plan» hacia `/planes/:planId`.

La tarjeta P-04 se conserva; el historial usa la suya para no mezclar la situación con el listado general.

### D4. Página de historial

`HistorialPlanesPage` lee `alumnoId` de la ruta. Si existe, el título usa `location.state.alumno.nombre` o el primer plan de la página; si no, muestra «Mi historial». Incluye encabezado con «Volver» (`/mis-alumnos` para profesor, `/` para alumno), grilla de tarjetas, paginación y estados de carga, vacío y error. El error `403/404` se presenta como «Historial no disponible» con vuelta.

### D5. Pruebas

- Service: parámetro `alumnoId`.
- Hook: clave y parámetro.
- `PlanHistorialCard.test.tsx`: situación, autor, período y enlace.
- `HistorialPlanesPage.test.tsx`: historial con tarjetas, vacío, error, paginación y título del profesor.
- `MisAlumnosPage.test.tsx`: enlace «Ver historial».
- Rutas: acceso permitido/denegado y teclado.

## Risks / Trade-offs

- **Nombre del alumno en acceso directo:** si no llega por `state` y el historial está vacío, el título es genérico; no se inventa una lectura por identificador.
- **Situación:** la calcula el backend; el front solo la rotula. No se recalcula con la hora del navegador.
- **Copia:** queda fuera; el historial ya deja el origen disponible para el cambio siguiente.

## Migration Plan

Sin migración ni backend. Se verifica con `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate add-plan-history --strict`.

## Open Questions

Ninguna que cambie el alcance.
