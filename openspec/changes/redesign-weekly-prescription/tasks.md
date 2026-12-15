# Tasks

## 1. Cabecera y configuración

- [x] 1.1 Mover `Copiar de` y `Comentario` a la cabecera como botones con diálogo reutilizando `CopiaOrigenField` y `ComentarioField`, con indicadores de contenido; conservar `Cancelar` y `Guardar` al final.
- [x] 1.2 Convertir `PlanBaseFields` en una barra compacta de una fila con los cinco campos en `grid-cols-5`, controles de altura `h-9` y título discreto.

## 2. Área principal y tabla

- [x] 2.1 Organizar el constructor en dos columnas con Movilidad y Core lado a lado, días y fuerza debajo, y Prescripción semanal fija a la derecha.
- [x] 2.2 Reemplazar las tarjetas semanales por una tabla compacta `Sem`/`Series`/`Cantidad`/`RIR`/`Desc. (s)` con filas `S1`..`S12`, scroll interno y encabezado fijo.
- [x] 2.3 Compactar bloques de ejercicios y actualizar las pruebas del constructor para diálogos y rótulos de la tabla.

## 3. Verificación

- [x] 3.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test` y `yarn build`; registrar cada resultado real.
- [x] 3.2 Validar con `openspec validate redesign-weekly-prescription --strict` y revisar el diff completo.

## Workflow follow-up

- Commit sugerido: `fix(plans): redesign plan builder layout` con `Refs: openspec/changes/redesign-weekly-prescription`.
- No hacer push, abrir PR ni archivar sin autorización explícita.
