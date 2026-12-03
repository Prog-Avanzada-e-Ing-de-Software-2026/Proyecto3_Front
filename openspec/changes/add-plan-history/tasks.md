# Tasks

## 1. Contrato y estado

- [x] 1.1 Agregar `profesor` y `situacion` a `PlanListado` y `alumnoId` a `getPlanes`/`usePlanes`; probar el parámetro y la clave en `planes.service.test.ts` y `usePlanes.test.tsx`.
- [x] 1.2 Implementar `PlanHistorialCard` con situación, profesor, período y «Ver plan»; probar los tres estados y el enlace.

## 2. Página y navegación

- [x] 2.1 Implementar `HistorialPlanesPage` con título propio o del alumno, grilla, paginación, carga, vacío y error; probar cada estado.
- [x] 2.2 Montar `/historial` para el alumno y `/historial/:alumnoId` para el profesor con `plan:consultar`; probar acceso permitido y denegado.
- [x] 2.3 Agregar «Ver historial» a `AlumnoList` con el estado del alumno; probar el enlace desde `MisAlumnosPage`.

## 3. Cierre

- [x] 3.1 Revisar foco, etiquetas y navegación por teclado; comprobar la grilla en móvil y escritorio.
- [x] 3.2 Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate add-plan-history --strict`; registrar la evidencia.

## Evidencia

- 1.1-1.2: `planes.service.test.ts`, `usePlanes.test.tsx`, `PlanHistorialCard.test.tsx` (3 casos).
- 2.1-2.2: `HistorialPlanesPage.test.tsx` (7 casos) y rutas en `App.tsx`.
- 2.3: `MisAlumnosPage.test.tsx` verifica «Ver historial» y el enlace `/historial/2`.
- 3.1: prueba de foco por teclado y estructura responsive.
- 3.2: `yarn typecheck`, `yarn lint`, `yarn test` (24 archivos, 85 tests), `yarn format:check`, `yarn build` y `openspec validate add-plan-history --strict` en verde.
