# Tasks

## 1. Reacomodar el constructor

- [x] 1.1 Pasar «Configuración» a una barra horizontal adaptable arriba de los bloques de ejercicios; verificar que se muestra a ancho completo.
- [x] 1.2 Mostrar «Prescripción semanal» debajo de los ejercicios con una fila por semana y los cuatro campos Series, Cantidad, RIR y Descanso (s) acomodados a lo ancho; verificar el apilado en dos columnas en móvil.
- [x] 1.3 Conservar nombres de campo, `aria-label`, validaciones, errores y edición de valores; verificar con las pruebas existentes del constructor.

## 2. Verificación

- [x] 2.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test` y `yarn build`; registrar cada resultado real.
- [x] 2.2 Validar con `openspec validate redesign-weekly-prescription --strict` y revisar el diff completo.

## Workflow follow-up

- Commit sugerido: `fix(plans): rearrange weekly prescription editor` con `Refs: openspec/changes/redesign-weekly-prescription`.
- No hacer push, abrir PR ni archivar sin autorización explícita.
