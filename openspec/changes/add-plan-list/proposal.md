# Proposal

## Why

El wireframe P-04 muestra la pantalla «Planes de entrenamiento» del profesor. El backend ya expone `GET /api/planes` y `GET /api/planes/:planId`, pero el frontend no tiene la pantalla ni el detalle. Hoy el profesor solo puede entrar al constructor desde el listado de alumnos.

## What Changes

- Agregar la pantalla `/planes` con el listado paginado de planes, tarjetas con número, objetivo, alumno, período, semanas y días, y los estados de carga, vacío y error.
- Agregar `/planes/:planId` para ver el detalle de un plan con sus bloques, días y prescripciones.
- Agregar «Crear plan» en el encabezado, que lleva a la selección de alumno existente.
- Agregar «Planes» a la navegación del profesor y proteger las rutas con `plan:consultar`.
- Mostrar «Todos» como único filtro disponible; «Personalizados» y «Copias» quedan deshabilitados porque el backend no distingue el origen de un plan.
- Mostrar «Copiar» deshabilitado: la copia sigue siendo un flujo del cliente sobre el alta y no forma parte de este cambio.

## Capabilities

### New Capabilities

- `planes-listado`: listado y detalle de planes del profesor o del alumno titular, con permisos, paginación y estados de interfaz.

### Modified Capabilities

Ninguna. El alta del plan ya está cubierta por `add-plan-builder`; este cambio solo agrega lecturas.

## Impact

- **Rutas:** `/planes` y `/planes/:planId`; `/planes/nuevo/:alumnoId` se conserva.
- **Feature `planes`:** tipos del listado y del detalle, métodos de servicio, hooks de lectura, páginas y componentes de tarjeta/detalle.
- **Endpoints consumidos:** `GET /api/planes?page&limit` y `GET /api/planes/:planId`, ambos con `plan:consultar`.
- **Navegación:** «Planes» para el rol Profesor. El backend también permite al alumno listar sus propios planes; la pantalla de alumno queda para un cambio posterior.
- **Sin backend, migraciones ni dependencias nuevas.**

## Fuera de alcance

- Filtros «Personalizados» y «Copias»: requieren que el plan guarde su origen.
- Copia de plan en el servidor o en el cliente.
- Edición, eliminación, historial por rango de fechas y plan vigente (ya existe su propia lectura).
- Pantalla de planes del alumno; el endpoint la habilita, pero la experiencia mobile-first del alumno pertenece a otro cambio.
