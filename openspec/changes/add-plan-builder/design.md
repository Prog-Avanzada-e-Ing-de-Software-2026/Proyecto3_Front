# Design

> **Implementación actual:** el flujo del profesor se renderiza dentro de `Mis alumnos`. No existen las rutas `/planes*` ni `/historial/:alumnoId`; las referencias a páginas y rutas de este documento describen el diseño original y quedaron reemplazadas por la ficha del alumno.

## Context

Ver `proposal.md`. El backend implementa `POST /api/planes` y las lecturas de apoyo; el frontend consume esos contratos. La sesión, los guards por rol, TanStack Query, React Hook Form + Zod y los controles compartidos ya existen.

## Goals / Non-Goals

**Goals:** construir el plan desde la ficha de un alumno asignado, validar el contrato y comunicar el resultado.

**Non-Goals:** consulta del plan vigente, historial, edición, eliminación y copia en el servidor.

## Decisions

### D1. Feature y composición

`src/features/planes/` contiene `api/planes.service.ts`, `types.ts`, `schemas/plan.schema.ts`, `hooks/`, `components/` y `pages/MisAlumnosPage.tsx`.

`MisAlumnosPage` lista los alumnos asignados con `AlumnoRows`. Al abrir uno, renderiza `AlumnoFicha`, que concentra las pestañas Plan, Entrenamientos y Seguimiento. La pestaña Plan alterna entre `PlanHistorialSection`, `PlanDetalleSection` y `PlanBuilderForm`; no hay una página separada para el constructor.

### D2. Constructor

`PlanBuilderForm` recibe el alumno seleccionado, la lista de alumnos asignados para el selector, los planes propios para la copia y un `onCancel` que vuelve al historial de la ficha. El encabezado vive en `PlanBuilderHeader`.

`CopiaOrigenField` es un select de planes propios; al elegir uno, `usePlanCopia` carga el detalle y precarga el formulario. La fecha de inicio queda vacía. La copia no envía el id del origen.

### D3. Validación y contrato

Zod valida fecha `YYYY-MM-DD`, 4 a 12 semanas, bloques no vacíos, 1 a 5 días con fuerza, comentario de hasta 1000 caracteres y prescripciones completas. El comentario vacío se omite del body; el backend lo normaliza a `null`. Los errores `409` se distinguen por `error.code` (`PLAN_SOLAPADO`, `ALUMNO_NO_ACTIVO`).

El formulario conserva el ejercicio elegido con nombre y foto para mostrarlo; el alta lo reduce a su identificador.

### D4. Rutas y acceso

`/mis-alumnos` monta `MisAlumnosPage`. La ruta está protegida por `RequireAuth` y `RequireRole role="Profesor"`; no se usa `RequirePermission` porque el árbol de rutas ya está organizado por rol. El backend sigue autorizando cada operación.

### D5. Pruebas

- `PlanBuilderForm.test.tsx`: validación, envío, cambio de alumno, duplicados, conflicto y teclado.
- `PlanBuilderForm.copia.test.tsx`: precarga, origen de 6 semanas, orden y origen fallido.
- `PlanHistorialSection.test.tsx` y `PlanDetalleSection.test.tsx`: flujo inline.
- `planes.service.test.ts` y `useCreatePlan.test.tsx`: contrato y mutación.

## Risks / Trade-offs

- **Copiar un plan:** el select solo ofrece planes del profesor, que el backend filtra por autor; así se mantiene RN-13 sin comparar perfiles en el cliente.
- **Formulario largo:** se mantiene en una sola vista con secciones; si crece, se parte por bloque.
