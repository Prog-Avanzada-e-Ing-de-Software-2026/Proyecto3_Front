# Design

> **Implementación actual:** el flujo del profesor se renderiza dentro de `Mis alumnos`. No existen las rutas `/planes*` ni `/historial/:alumnoId`; las referencias a páginas y rutas de este documento describen el diseño original y quedaron reemplazadas por la ficha del alumno.

## Context

Ver `proposal.md`. El backend devuelve `GET /api/planes?alumnoId=` con `profesor` y `situacion`, y `GET /api/planes/:planId` para el detalle. El frontend ya tiene `planes.service.ts`, `usePlanes`, `PlanHistorialCard` y `PlanDetalle`.

## Decisions

### D1. Composición

`/mi-plan` (rol Alumno) monta `MiPlanPage`: la pestaña «Vigente» muestra `PlanDetalleSection` con el plan vigente y la pestaña «Historial de planes» usa `PlanHistorialSection` sin `alumnoId` ni `onCrear`. El detalle de cualquier plan se abre inline.

`AlumnoFicha` concentra el flujo del profesor dentro de `Mis alumnos`. La pestaña Plan muestra `PlanHistorialSection`; «Ver plan» abre `PlanDetalleSection` en la misma ficha; «Registrar plan» abre `PlanBuilderForm`. No hay una ruta de historial de planes separada.

`/historial` sigue siendo el historial de entrenamientos del alumno que ya existe en `develop`; no se reutiliza para planes.

### D2. Contrato y estado

`PlanListado` incluye `profesor: { id, nombre }` y `situacion: 'finalizado' | 'vigente' | 'futuro'`. `planesService.getPlanes` acepta `alumnoId`; `usePlanes` lo incluye en la clave `['planes', 'listado', { alumnoId, page, limit }]`. El detalle usa `usePlanById`.

No se copia la respuesta a `useState`: TanStack Query es la fuente.

### D3. Tarjeta de historial

`PlanHistorialCard` muestra «Plan #N · Objetivo», el `Badge` de situación (`Vigente` con acento, `Futuro` secundario, `Finalizado` outline), «Alumno: …», «Profesor: …», el período y «N semanas · M días». «Ver plan» es un botón que abre el detalle inline; no navega a otra ruta.

### D4. Detalle

`PlanDetalleSection` consulta el plan por identificador y reutiliza `PlanDetalle`. Muestra objetivo, alumno, período, fecha de registro, comentario, movilidad, core, días y prescripciones; las fotos vienen firmadas por el backend. Los errores `403/404` se presentan como «Plan no disponible» con vuelta al historial.

### D5. Pruebas

- `PlanHistorialSection.test.tsx`: historial con tarjetas, «Ver plan», «Registrar plan», vacío y paginación.
- `PlanDetalleSection.test.tsx`: detalle, «Registrado:», 404 y vuelta.
- `PlanHistorialCard.test.tsx`: situación, autor y acción.
- `MiPlanPage.test.tsx`: plan vigente, historial, detalle y sin vigente.
- `MisAlumnosPage.test.tsx`: filas de alumnos y apertura de la ficha.

## Risks / Trade-offs

- **Nombre del alumno:** la ficha ya lo conoce; no se inventa una lectura por identificador.
- **Situación:** la calcula el backend; el front solo la rotula.
