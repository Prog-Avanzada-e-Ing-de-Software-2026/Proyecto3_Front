# Design

## Context

Ver `proposal.md`. `PlanCard` ya muestra el plan del listado P-04 y el backend filtra ese listado por planes creados por el profesor autenticado (`add-plan-list`). `GET /api/planes/:planId` devuelve la estructura completa y `PlanBuilderForm` ya construye el alta.

## Goals / Non-Goals

**Objetivo:** precargar el constructor desde un plan del listado y guardar una copia como alta nueva.

**Fuera de alcance:** copia desde el historial, copia en el servidor, edición del origen y reutilización de fechas.

## Decisions

### D1. Origen seguro en el listado P-04

`PlanCard` recibe `puedeCopiar`. `PlanesPage` lo obtiene con `useCan('plan:crear')` y lo pasa a la tarjeta. «Copiar» es un `Link` a `/planes/nuevo/:alumnoId` con `state: { alumno, copiaPlanId }`. El listado P-04 ya está filtrado por el backend a planes creados por el profesor y de alumnos asignados, así que la copia cumple RN-13 sin depender de comparar perfiles en el front.

No se habilita la copia desde `/historial`: ese listado incluye planes de otros autores y el front no conoce el id del perfil del profesor para filtrarlos.

### D2. Estado de navegación y carga del origen

`PlanBuilderPage` lee `copiaPlanId` del estado y lo pasa a `PlanBuilderForm`. El formulario consulta `usePlanById(copiaPlanId)`; mientras carga, muestra «Cargando plan para copiar…» y no permite guardar. Si falla, muestra un aviso con «Empezar desde cero».

Al recibir el detalle, un efecto aplica `form.reset` una sola vez por `copiaPlanId`:
- `objetivoId` del origen;
- `movilidad` y `core` mapeados a `Ejercicio[]` (id, nombre y foto; el resto de campos del contrato queda vacío);
- `dias` con sus ejercicios en orden;
- `prescripcionesSemanales` con los cuatro valores del origen;
- `comentario` del origen;
- `cantidadSemanas` según la cantidad de prescripciones;
- `fechaDesde` vacía.

`PlanBaseFields` recibe `copia` y muestra «Copiar de» con el número y objetivo del origen; sin copia mantiene «— desde cero —».

### D3. Guardado y errores

El envío sigue usando `usePlanSubmit`: no se envía `copiaPlanId`. La fecha vacía la detecta Zod; el solapamiento lo devuelve el backend y se muestra como conflicto. «Empezar desde cero» resetea el formulario a los valores iniciales y oculta el origen, sin cambiar de ruta.

### D4. Pruebas

- `PlanCard.test.tsx`: «Copiar» habilitado con enlace y estado, y deshabilitado sin permiso.
- `PlanesPage.test.tsx`: pasa el permiso de copia.
- `PlanBuilderForm.test.tsx`: precarga de bloques, días, prescripciones y comentario; fecha vacía; envío sin `copiaPlanId`; origen con error y «Empezar desde cero».
- `PlanBuilderPage.test.tsx`: propaga `copiaPlanId` al formulario.

## Risks / Trade-offs

- **Objetivo o ejercicios borrados:** la copia puede traer ids que ya no estén disponibles; el backend responde `400` y la interfaz muestra el campo. No se resuelven ejercicios por nombre.
- **Fecha:** no se copia el período; el usuario debe elegir uno que no se solape. Es deliberado.
- **Historial:** la copia desde historial queda fuera para no violar RN-13 sin el perfil del profesor.

## Migration Plan

Sin backend ni migración. Verificación con `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate add-plan-copy --strict`.

## Open Questions

Ninguna que cambie el alcance.
