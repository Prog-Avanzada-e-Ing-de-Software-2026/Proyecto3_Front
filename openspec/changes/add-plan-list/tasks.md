# Tasks

## 1. Contrato y estado

- [x] 1.1 Agregar `PlanListado` y `PlanDetalle` a `features/planes/types.ts` y `getPlanes`/`getPlanById` a `planes.service.ts`; probar rutas, parámetros y propagación de errores en `planes.service.test.ts`.
- [x] 1.2 Implementar `usePlanes` con `alumnoId` y `usePlanById` con claves estables de TanStack Query; probar consulta, paginación y error.

## 2. Historial dentro de la ficha

- [x] 2.1 Implementar `PlanHistorialCard` con número, objetivo, período, semanas, días, situación, profesor y acción «Ver plan»; probar el contenido y la acción.
- [x] 2.2 Implementar `PlanHistorialSection` dentro de `AlumnoFicha` con «Registrar plan», grilla, paginación y estados de carga, vacío y error; sin filtros de origen.
- [x] 2.3 Componer `MisAlumnosPage` con `AlumnoRows` y `AlumnoFicha`; no hay rutas `/planes*` ni `RequirePermission`.

## 3. Detalle

- [x] 3.1 Implementar `PlanDetalle` con objetivo, alumno, período, fecha de registro, comentario, movilidad, core, días y prescripciones en orden.
- [x] 3.2 Implementar `PlanDetalleSection` dentro de la ficha con carga, error, 404 y «Plan no disponible» con vuelta al historial.
- [x] 3.3 Verificar que «Ver plan» abre el detalle en la ficha y que «Registrar plan» abre el constructor.

## 4. Verificación

- [x] 4.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn build`, `yarn format:check` y `openspec validate add-plan-list --strict`.

## Evidencia

- 1.1-1.2: `planes.service.test.ts`, `usePlanes.test.tsx` y `usePlanById.test.tsx`.
- 2.1-2.3: `PlanHistorialCard.test.tsx`, `PlanHistorialSection.test.tsx` y `MisAlumnosPage.test.tsx`.
- 3.1-3.3: `PlanDetalleSection.test.tsx` y `PlanDetalle` en la ficha.
- 4.1: typecheck, lint, tests, build, formato y OpenSpec en verde.
