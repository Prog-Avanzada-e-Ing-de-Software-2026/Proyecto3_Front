# Proposal

> **Implementación actual:** el flujo del profesor se renderiza dentro de `Mis alumnos`. No existen las rutas `/planes*` ni `/historial/:alumnoId`; las referencias a páginas y rutas de este documento describen el diseño original y quedaron reemplazadas por la ficha del alumno.

## Why

La HU 1 exige que un profesor registre un plan de entrenamiento para un alumno asignado. El backend ya expone el alta (`POST /api/planes`) y las lecturas de apoyo (alumnos asignados, objetivos de plan y ejercicios), pero el frontend todavía no tiene una pantalla que permita armar y enviar ese plan.

## What Changes

- Mostrar los alumnos asignados en `Mis alumnos` y abrir la ficha del alumno.
- Renderizar el constructor dentro de la ficha, con fecha de inicio, 4 a 12 semanas, objetivo, comentario, movilidad, core, 1 a 5 días de fuerza y una prescripción por semana.
- Enviar el plan con `POST /api/planes`, informar el resultado y reflejar los errores de validación, autorización y conflicto.
- Permitir copiar un plan visible desde el mismo constructor, sin una página de planes separada.

## Capabilities

### New Capabilities

- `planes`: registro de un plan de entrenamiento por parte de un profesor para un alumno asignado, incluida la selección de alumno, objetivo y ejercicios, la estructura semanal y el envío del alta.

### Modified Capabilities

Ninguna. La autenticación y los permisos ya existen; este cambio consume la sesión vigente y las rutas se organizan por rol.

## Impact

- **Rutas:** `/mis-alumnos` muestra los alumnos asignados; el constructor se renderiza dentro de `AlumnoFicha`, sin una ruta `/planes` separada.
- **Feature:** `src/features/planes/` con `api/planes.service.ts`, `types.ts`, `schemas/plan.schema.ts`, `hooks/`, `components/` y `pages/MisAlumnosPage.tsx`.
- **Endpoints consumidos:** `GET /api/alumnos/asignados`, `GET /api/objetivos-plan`, `GET /api/ejercicios` y `POST /api/planes`.
- **Permisos del backend:** `plan:crear`, `alumno:consultar`, `ejercicio:consultar` y `objetivo-plan:consultar`; el acceso a la ficha se resuelve por rol en el frontend.
- **Dependencias:** reutiliza `src/lib/api.ts`, TanStack Query, React Hook Form + Zod, los controles compartidos y la paginación existente.

## Fuera de alcance

- Consulta del plan vigente (HU 3), historial de planes (HU 4), planes futuros (HU 5) y edición o eliminación (HU 6).
- Copia de plan en el servidor: el cliente la resuelve con el alta y la lectura del detalle.
- CRUD de catálogos, gestión de alumnos o profesores y registro de entrenamientos.
