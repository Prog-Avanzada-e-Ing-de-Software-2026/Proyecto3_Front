# Design

> **Implementación actual:** el flujo del profesor se renderiza dentro de `Mis alumnos`. No existen las rutas `/planes*` ni `/historial/:alumnoId`; las referencias a páginas y rutas de este documento describen el diseño original y quedaron reemplazadas por la ficha del alumno.

## Context

Ver `proposal.md`. El backend expone `GET /api/planes?alumnoId=` y `GET /api/planes/:planId` con `plan:consultar`; el frontend ya tiene la feature `planes`, el alta y la selección de alumnos.

## Decisions

### D1. Composición dentro de la ficha

`MisAlumnosPage` lista los alumnos asignados con `AlumnoRows`. Al abrir uno, `AlumnoFicha` muestra las pestañas Plan, Entrenamientos y Seguimiento. La pestaña Plan usa `PlanHistorialSection` para el historial, `PlanDetalleSection` para el detalle y `PlanBuilderForm` para el alta.

No hay rutas `/planes*`; el flujo vive dentro de `/mis-alumnos` y se protege con `RequireRole role="Profesor"`. No se usa `RequirePermission` porque el árbol de rutas ya está organizado por rol.

### D2. Contratos y estado del servidor

`types.ts` agrega `PlanListado` (`id`, `numeroPlan`, `objetivo`, `alumno`, `profesor`, `fechaDesde`, `fechaHasta`, `cantidadSemanas`, `cantidadDias`, `situacion`) y `PlanDetalle`.

`planesService.getPlanes` acepta `alumnoId`; `usePlanes` lo incluye en la clave `['planes', 'listado', { alumnoId, page, limit }]`. `usePlanById` consulta el detalle. TanStack Query es la única fuente de estado del servidor.

### D3. Historial y tarjetas

`PlanHistorialSection` muestra el historial del alumno con `PlanHistorialCard`, paginación y estados de carga, vacío y error. Cada tarjeta muestra número, objetivo, período, semanas, días, situación y profesor autor; «Ver plan» avisa a la ficha para abrir `PlanDetalleSection`.

El formato de fechas usa `Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short' })` y compone «15 oct – 12 nov». La situación la calcula el backend; el front solo la rotula.

### D4. Detalle

`PlanDetalleSection` lee el plan por identificador y reutiliza `PlanDetalle` para mostrar objetivo, alumno, período, fecha de registro, comentario, movilidad, core, días y prescripciones. La fecha de registro se muestra en `America/Argentina/Buenos_Aires`. Los errores `403/404` se presentan como «Plan no disponible» con vuelta al historial.

### D5. Pruebas

- `PlanHistorialSection.test.tsx`: tarjetas, «Ver plan», «Registrar plan», vacío y paginación.
- `PlanDetalleSection.test.tsx`: detalle, «Registrado:», 404 y vuelta al historial.
- `PlanHistorialCard.test.tsx`: situación, autor y acción.
- `MisAlumnosPage.test.tsx`: filas de alumnos y apertura de la ficha.

## Risks / Trade-offs

- **Lista de alumnos:** el listado usa paginación; la ficha conserva el alumno seleccionado aunque la página cambie.
- **Origen del plan:** el modelo no distingue personalizado/copia; no se ofrecen filtros que el backend no puede resolver.
