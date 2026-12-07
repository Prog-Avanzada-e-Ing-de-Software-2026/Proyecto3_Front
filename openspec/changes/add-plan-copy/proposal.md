# Proposal

> **Implementación actual:** el flujo del profesor se renderiza dentro de `Mis alumnos`. No existen las rutas `/planes*` ni `/historial/:alumnoId`; las referencias a páginas y rutas de este documento describen el diseño original y quedaron reemplazadas por la ficha del alumno.

## Why

La HU 1 permite crear un plan desde cero o copiando un plan anterior propio. El backend no distingue el origen y no expone una copia en el servidor; el cliente puede reutilizar el detalle y el alta existentes.

## What Changes

- Ofrecer «Copiar de» dentro del constructor con un select de planes visibles.
- Precargar objetivo, movilidad, core, días, prescripciones y comentario del origen; dejar la fecha de inicio vacía.
- No enviar el identificador del origen: la copia es un alta normal.

## Capabilities

### New Capabilities

- `planes-copia`: copia asistida de un plan visible hacia el constructor de alta.

### Modified Capabilities

Ninguna. El alta y el listado conservan su contrato.

## Impact

- **Frontend:** `CopiaOrigenField`, `PlanBuilderForm`, `PlanBaseFields`, `usePlanCopia` y `AlumnoFicha`.
- **Backend:** sin cambios; se reutilizan `GET /api/planes/:planId` y `POST /api/planes`.
- **Origen de la copia:** el select usa el listado general del profesor, que incluye planes de cualquier autor para sus alumnos asignados. El servidor no recibe el origen.

## Fuera de alcance

- Copia en el servidor.
- Comparar perfiles en el frontend: el backend ya filtra el listado por autor.
