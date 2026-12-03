# Tasks

## 1. Acción de copia

- [x] 1.1 Agregar `puedeCopiar` a `PlanCard` y habilitar «Copiar» como enlace al constructor con `state: { alumno, copiaPlanId }`; probar el enlace y el estado deshabilitado.
- [x] 1.2 Pasar `useCan('plan:crear')` desde `PlanesPage` y actualizar sus pruebas.

## 2. Precarga del constructor

- [x] 2.1 Leer `copiaPlanId` del estado en `PlanBuilderPage` y pasarlo a `PlanBuilderForm`; probar la propagación.
- [x] 2.2 Cargar el detalle con `usePlanById`, aplicar `form.reset` una sola vez y mapear objetivo, bloques, días, prescripciones y comentario; dejar `fechaDesde` vacía.
- [x] 2.3 Mostrar «Copiar de» con el origen en `PlanBaseFields`; probar el texto y el estado sin copia.
- [x] 2.4 Mostrar carga, error y «Empezar desde cero» si el origen no se puede cargar; probar el descarte.

## 3. Verificación

- [x] 3.1 Probar que el alta de la copia no envía `copiaPlanId` y que la fecha vacía bloquea el envío.
- [x] 3.2 Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate add-plan-copy --strict`; registrar la evidencia.

## Evidencia

- 1.1-1.2: `PlanCard.test.tsx` (2 casos) y `PlanesPage.test.tsx` con `useCan`.
- 2.1-2.4: `PlanBuilderPage.test.tsx` propaga `copiaPlanId`; `PlanBuilderForm.copia.test.tsx` precarga y prueba el origen fallido.
- 3.1: el cuerpo del alta no incluye `copiaPlanId`; la fecha vacía bloquea el envío.
- 3.2: `yarn typecheck`, `yarn lint`, `yarn test` (25 archivos, 89 tests), `yarn format:check`, `yarn build` y `openspec validate add-plan-copy --strict` en verde.
