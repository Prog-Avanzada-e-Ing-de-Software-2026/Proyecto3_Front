# Design

## Context

Ver `proposal.md`. El backend ya expone `GET /api/planes?page&limit` y `GET /api/planes/:planId` con `plan:consultar`; el frontend ya tiene la feature `planes` con el alta, la selección de alumnos y la consulta del plan vigente. La pantalla P-04 reutiliza el lenguaje visual del constructor.

## Goals / Non-Goals

**Objetivo:** entregar el listado y el detalle de planes con permisos, paginación, estados y responsive.

**Fuera de alcance:** origen del plan, copia, edición, eliminación, historial por fechas y pantalla del alumno.

## Decisions

### D1. Rutas y navegación

- `/planes` monta `PlanesPage`; `/planes/:planId` monta `PlanDetallePage`.
- `/planes/nuevo/:alumnoId` se conserva. La ruta del detalle no colisiona porque el alta tiene tres segmentos.
- Ambas rutas cuelgan de `RequireAuth`, `RequireRole role="Profesor"` y `RequirePermission permission="plan:consultar"`.
- `navigation.ts` suma «Planes» a los destinos del Profesor. «Crear plan» navega a `/mis-alumnos`, la selección de alumno existente.

### D2. Contratos y estado del servidor

`types.ts` agrega `PlanListado` (`id`, `numeroPlan`, `objetivo`, `alumno`, `fechaDesde`, `fechaHasta`, `cantidadSemanas`, `cantidadDias`) y `PlanDetalle` (la misma estructura del plan vigente: fechas, comentario, `profesorId`, bloques, días y prescripciones).

`planes.service.ts` suma `getPlanes({ page, limit }, signal)` y `getPlanById(planId, signal)`. Los hooks `usePlanes` y `usePlanById` usan las claves `['planes', 'listado', { page, limit }]` y `['planes', 'detalle', planId]`, con `keepPreviousData` en el listado. No se copia estado remoto a `useState`.

### D3. Listado y tarjetas

`PlanesPage` compone el encabezado «Planes de entrenamiento» con «Crear plan», los filtros y una grilla de `PlanCard`. La tarjeta muestra «Plan #N · Objetivo», un `Badge` con el objetivo, «Alumno: …», el período formateado, «N semanas · M días» y las acciones «Ver plan» (`Link` a `/planes/:planId`) y «Copiar» deshabilitada con una explicación.

El formato de fechas se hace con `Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short' })` y se compone «15 oct – 12 nov». No se inventa un estado de plan: el backend no lo expone en el listado.

«Todos» es el único filtro activo. «Personalizados» y «Copias» se renderizan deshabilitados con `title` y texto accesible que explican que el backend no distingue el origen.

### D4. Detalle

`PlanDetallePage` lee el plan por identificador y reutiliza un componente `PlanDetalle` para mostrar objetivo, alumno, período, fecha de registro, comentario, movilidad, core, días con ejercicios y prescripciones. La fecha de registro se muestra en `America/Argentina/Buenos_Aires` con fecha y hora. Los errores `404/403` se presentan como «Plan no disponible» con enlace de vuelta; `401` lo maneja el interceptor de sesión. Los bloques y semanas se muestran en el orden que entrega el backend.

### D5. Errores, permisos y responsive

- Listado: carga, vacío y error con reintento; no se muestra una lista vacía ante un error.
- Detalle: carga, no disponible y error de red.
- La visibilidad de «Planes» y de las rutas es de interfaz; el backend autoriza cada lectura.
- La grilla usa una columna en móvil y tres en escritorio; el detalle apila bloques en móvil y usa dos columnas en escritorio. Los enlaces y botones son nativos y tienen foco visible.

### D6. Pruebas

- `planes.service.test.ts`: rutas, parámetros y propagación de errores de las dos lecturas.
- `usePlanes`/`usePlanById`: consulta con las claves y parámetros, y error.
- `PlanesPage.test.tsx`: tarjetas, filtros deshabilitados, vacío, error y paginación.
- `PlanDetallePage.test.tsx` y `PlanDetalle.test.tsx`: estructura, orden y estado no disponible.
- Rutas: acceso permitido/denegado.

## Risks / Trade-offs

- **Origen del plan:** el wireframe muestra filtros que el modelo no soporta; quedan deshabilitados y documentados.
- **Copia:** el botón se muestra deshabilitado para no prometer una acción inexistente.
- **N+1 evitado:** el listado usa el endpoint paginado, no una consulta por alumno.
- **Formato de fechas:** se fija `es-AR` para que el período sea legible sin depender del locale del navegador.

## Migration Plan

Sin migración ni cambios de backend. Se verifica con `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate add-plan-list --strict`.

## Open Questions

Ninguna que cambie el alcance. La pantalla del alumno y el origen del plan quedan para cambios posteriores.
