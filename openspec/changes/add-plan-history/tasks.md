# Tasks

## 1. Contrato y lectura

- [x] 1.1 Agregar `profesor` y `situacion` a `PlanListado` y `alumnoId` a `usePlanes`; probar la consulta del historial por alumno y la exclusión de ajenos.
- [x] 1.2 Implementar `PlanHistorialCard` con situación (`finalizado`, `vigente`, `futuro`), profesor autor, período y acción «Ver plan»; probar los tres estados.
- [x] 1.3 Implementar `PlanDetalleSection` con carga, error, 404 y vuelta al historial; probar el detalle.

## 2. Historial dentro de la ficha

- [x] 2.1 Implementar `PlanHistorialSection` con grilla, paginación, carga, vacío y error; probar cada estado.
- [x] 2.2 Integrar el historial en `AlumnoFicha` dentro de `Mis alumnos`; no hay ruta `/historial/:alumnoId` para planes y `/historial` sigue siendo el historial de entrenamientos.
- [x] 2.3 Agregar «Ver planes» a `AlumnoRows` y abrir la ficha del alumno; probar el acceso desde `MisAlumnosPage`.

## 3. Verificación

- [x] 3.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn build`, `yarn format:check` y `openspec validate add-plan-history --strict`.

## Evidencia

- 1.1-1.3: `usePlanes.test.tsx`, `PlanHistorialCard.test.tsx` y `PlanDetalleSection.test.tsx`.
- 2.1-2.3: `PlanHistorialSection.test.tsx` y `MisAlumnosPage.test.tsx`.
- 3.1: typecheck, lint, tests, build, formato y OpenSpec en verde.
