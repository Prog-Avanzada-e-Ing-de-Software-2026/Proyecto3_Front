# Proposal

## Why

La HU 1 exige que un profesor registre un plan de entrenamiento para un alumno asignado. El backend ya expone el alta (`POST /api/planes`) y las lecturas de apoyo (alumnos asignados, objetivos de plan y ejercicios), pero el frontend todavía no tiene ninguna pantalla que permita armar y enviar ese plan.

## What Changes

- Agregar el listado de alumnos activos asignados al profesor autenticado, con búsqueda por nombre y paginación, como punto de entrada al alta.
- Agregar el constructor de plan: fecha de inicio, cantidad de semanas (4 a 12), objetivo, comentario opcional, bloques de movilidad y core, entre 1 y 5 días de fuerza, y una prescripción semanal por semana.
- Permitir buscar y seleccionar ejercicios del catálogo, conservando el orden de cada bloque y evitando repetir un ejercicio en el mismo día según lo que la interfaz puede anticipar.
- Enviar el plan con `POST /api/planes`, informar el resultado y reflejar los errores de validación, autorización y conflicto que devuelve el servidor.
- Exponer las rutas y acciones según rol y permisos (`plan:crear`, `alumno:consultar`, `ejercicio:consultar`, `objetivo-plan:consultar`), sin reemplazar la autorización del backend.
- Cubrir los estados de carga, vacío y error de los catálogos y del envío, con una experiencia prioritaria de escritorio para el profesor y utilizable en móvil.

## Capabilities

### New Capabilities

- `planes`: registro de un plan de entrenamiento por parte de un profesor para un alumno asignado, incluida la selección de alumno, objetivo y ejercicios, la definición de la estructura semanal y el envío del alta.

### Modified Capabilities

Ninguna. La autenticación y los permisos ya existen; este cambio solo consume la sesión vigente.

## Impact

- **Rutas:** `/mis-alumnos` deja de ser un marcador y muestra los alumnos asignados; `/planes/nuevo/:alumnoId` monta el constructor.
- **Feature:** `src/features/planes/` con `api/planes.service.ts`, `types.ts`, `schemas/plan.schema.ts`, `hooks/`, `components/` y `pages/`.
- **Endpoints consumidos:** `GET /api/alumnos/asignados`, `GET /api/objetivos-plan`, `GET /api/ejercicios` y `POST /api/planes`. Todos existen en el backend aprobado.
- **Permisos del backend:** `plan:crear`, `alumno:consultar`, `ejercicio:consultar` y `objetivo-plan:consultar`; el catálogo local de permisos hoy está vacío y este cambio incorpora los nombres que usa.
- **Dependencias:** reutiliza `src/lib/api.ts`, TanStack Query, React Hook Form + Zod, los controles compartidos y la paginación existente. No agrega dependencias ni cambia el backend.

## Fuera de alcance

- Consulta del plan vigente (HU 3), historial de planes (HU 4), planes futuros (HU 5) y edición o eliminación (HU 6).
- Copia de plan en el servidor: el cliente la resolverá con el alta y la lectura de HU 3 en un cambio posterior.
- CRUD de catálogos, gestión de alumnos o profesores y registro de entrenamientos.
- Cambios en la autenticación, en los roles, en los permisos del backend o en el contrato de la API.
- Validación autoritativa de reglas de negocio en el frontend: RN-01 a RN-07, RN-09, RN-10, RN-11 y RN-13 se siguen resolviendo en el backend; la interfaz solo anticipa formato y evita envíos inválidos evidentes.
