# Proposal

> **Implementación actual:** el flujo del profesor se renderiza dentro de `Mis alumnos`. No existen las rutas `/planes*` ni `/historial/:alumnoId`; las referencias a páginas y rutas de este documento describen el diseño original y quedaron reemplazadas por la ficha del alumno.

## Why

El wireframe del profesor muestra el historial de planes del alumno dentro de su ficha. El backend ya expone `GET /api/planes?alumnoId=` y `GET /api/planes/:planId`, pero el frontend todavía no muestra ese historial ni el detalle dentro de `Mis alumnos`.

## What Changes

- Mostrar, dentro de la ficha del alumno, el historial de planes con tarjetas que incluyan número, objetivo, período, semanas, días y situación.
- Mostrar el detalle del plan dentro de la misma ficha, con bloques, días y prescripciones.
- Ofrecer «Registrar plan» desde la ficha y abrir el constructor inline.
- Cubrir carga, vacío, error y paginación.

## Capabilities

### New Capabilities

- `planes-listado`: historial y detalle de planes del alumno dentro de la ficha del profesor, con paginación y estados de interfaz.

### Modified Capabilities

Ninguna. El alta del plan ya está cubierta por `add-plan-builder`; este cambio agrega lecturas.

## Impact

- **Rutas:** el flujo vive dentro de `/mis-alumnos`; no hay rutas `/planes*`.
- **Feature `planes`:** tipos del listado y del detalle, métodos de servicio, hooks de lectura, `AlumnoFicha`, `PlanHistorialSection`, `PlanDetalleSection` y `PlanHistorialCard`.
- **Endpoints consumidos:** `GET /api/planes?alumnoId=` y `GET /api/planes/:planId`.
- **Navegación:** no se agrega «Planes» al menú; el profesor llega desde «Mis alumnos».
- **Sin backend, migraciones ni dependencias nuevas.**

## Fuera de alcance

- Filtros de origen personalizado/copia: el modelo no los distingue.
- Copia desde el listado: se resuelve en el constructor.
- Pantalla «Mi plan» del alumno: se cubre en `add-plan-history`.
