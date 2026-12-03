# Proposal

## Why

El wireframe P-04 muestra «Copiar» en cada plan, pero el botón está deshabilitado. El listado de planes del profesor ya trae los planes que él creó y el detalle expone la estructura completa; con eso la copia puede ser un flujo del cliente sin endpoint nuevo.

## What Changes

- Habilitar «Copiar» en cada plan del listado P-04 que el profesor pueda crear.
- Abrir el constructor del mismo alumno con la estructura del plan de origen precargada: objetivo, movilidad, core, días, prescripciones y comentario.
- Exigir una fecha de inicio nueva: la copia no reutiliza el período del origen.
- Mostrar el plan de origen en «Copiar de» y permitir empezar desde cero si el origen no se puede cargar.
- Mantener la copia en el cliente: se envía el alta normal con `POST /api/planes`; no se envía el identificador del origen.

## Capabilities

### New Capabilities

- `planes-copia`: copia asistida de un plan propio del profesor hacia el constructor de alta.

### Modified Capabilities

Ninguna. El alta y el listado conservan su contrato.

## Impact

- **Frontend:** `PlanCard`, `PlanesPage`, `PlanBuilderPage`, `PlanBuilderForm`, `PlanBaseFields` y el estado de navegación del constructor.
- **Backend:** sin cambios; se reutilizan `GET /api/planes/:planId` y `POST /api/planes`.
- **RN-13:** la copia se ofrece solo desde el listado P-04, que el backend filtra por planes creados por el profesor autenticado. El servidor no recibe el origen y no puede validarlo por sí solo.

## Fuera de alcance

- Copia desde el historial por alumno: requeriría exponer el id del perfil del profesor para filtrar el autor.
- Copia en el servidor, edición del plan de origen y reutilización de fechas.
- Cambios de backend, migraciones o permisos.
