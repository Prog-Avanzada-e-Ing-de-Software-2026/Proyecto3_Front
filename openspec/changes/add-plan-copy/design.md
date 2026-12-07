# Design

> **Implementación actual:** el flujo del profesor se renderiza dentro de `Mis alumnos`. No existen las rutas `/planes*` ni `/historial/:alumnoId`; las referencias a páginas y rutas de este documento describen el diseño original y quedaron reemplazadas por la ficha del alumno.

## Context

Ver `proposal.md`. El backend expone `GET /api/planes/:planId` y `POST /api/planes`; el frontend ya tiene el constructor y el historial del alumno dentro de `Mis alumnos`. La copia es un flujo del cliente.

## Decisions

### D1. Origen seguro

El constructor recibe los planes visibles desde el listado general del profesor (`GET /api/planes`), que el backend filtra por alumnos asignados, sin importar el autor. `CopiaOrigenField` los ofrece en un select «Copiar de»; «— desde cero —» es la opción inicial. El origen nunca se envía al backend.

Así el origen no depende del id del perfil del profesor en la sesión.

### D2. Carga y precarga

`PlanBuilderForm` mantiene `copiaPlanId` en estado. Al elegir un origen, `usePlanCopia` consulta el detalle con `usePlanById`, muestra «Cargando plan para copiar…» y bloquea el guardado mientras carga. Si falla, ofrece «Empezar desde cero».

Al recibir el detalle, un efecto aplica `form.reset` una sola vez por origen:

- objetivo, movilidad, core, días y prescripciones del origen;
- `rir` y `segundosDeDescanso` nulos usan `prescripcionPorDefecto` (2 y 90), no `0`;
- comentario del origen;
- `cantidadSemanas` según la cantidad de prescripciones;
- `fechaDesde` vacía.

### D3. Guardado

El envío usa el alta normal y no incluye `copiaPlanId`. La fecha vacía la detecta Zod; el solapamiento y la pertenencia los valida el backend. «Empezar desde cero» resetea el formulario y limpia el origen.

### D4. Pruebas

- `PlanBuilderForm.copia.test.tsx`: precarga de bloques, días, prescripciones, comentario y origen de 6 semanas; fecha vacía; envío sin `copiaPlanId`; origen fallido.
- `PlanBuilderForm.test.tsx`: payload del alta y errores por código.
- `PlanHistorialSection.test.tsx`: historial del alumno dentro de la ficha.

## Risks / Trade-offs

- **Origen nulo:** si el plan no se puede cargar, se ofrece empezar desde cero en lugar de bloquear el constructor.
- **Lista de orígenes:** el select usa la primera página de planes visibles (hasta 100); el origen elegido se conserva aunque no esté en esa página.
