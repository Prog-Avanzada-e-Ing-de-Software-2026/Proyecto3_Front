# Tasks

## 1. Contrato y estado del servidor

- [x] 1.1 Agregar `PlanListado` y `PlanDetalle` a `features/planes/types.ts` y `getPlanes`/`getPlanById` a `planes.service.ts`; probar rutas, parámetros y propagación de errores en `planes.service.test.ts`.
- [x] 1.2 Implementar `usePlanes` y `usePlanById` con sus claves de TanStack Query; probar la consulta y el error con un `QueryClientProvider` de test.

## 2. Listado P-04

- [x] 2.1 Implementar `PlanCard` con número, objetivo, alumno, período, semanas, días y acciones «Ver plan»/«Copiar» deshabilitada; probar el contenido y los enlaces.
- [x] 2.2 Implementar `PlanesPage` con encabezado, «Crear plan», filtros «Todos/Personalizados/Copias», grilla, paginación y estados de carga, vacío y error; probar cada estado y la navegación.
- [x] 2.3 Montar `/planes` en `App.tsx` con `RequireRole` y `RequirePermission plan:consultar`, y agregar «Planes» a la navegación del Profesor; probar acceso permitido y denegado.

## 3. Detalle

- [x] 3.1 Implementar `PlanDetalle` con objetivo, alumno, período, comentario, movilidad, core, días y prescripciones en orden; probar la estructura y los ejercicios.
- [x] 3.2 Implementar `PlanDetallePage` en `/planes/:planId` con `plan:consultar`, estados de carga, error y «Plan no disponible» con vuelta al listado; probar el detalle y el 404.
- [x] 3.3 Verificar que «Ver plan» navega al detalle y que «Crear plan» lleva a la selección de alumnos.
- [x] 3.4 Mostrar la fecha de registro del plan en el detalle, formateada en `America/Argentina/Buenos_Aires`; probar el texto en el detalle. Trazabilidad: HU 3.

## 4. Cierre

- [x] 4.1 Revisar etiquetas, foco y navegación por teclado del listado y del detalle; comprobar la grilla en móvil y escritorio.
- [x] 4.2 Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate add-plan-list --strict`; registrar la evidencia.

## Evidencia

- 1.1-1.2: `planes.service.test.ts` y `usePlanes.test.tsx`/`usePlanById.test.tsx`.
- 2.1-2.2: `PlanCard.test.tsx` y `PlanesPage.test.tsx` (7 casos).
- 2.3: rutas y navegación en `App.tsx`/`navigation.ts`; `RequirePermission` ya probado.
- 3.1-3.3: `PlanDetallePage.test.tsx` (6 casos) con detalle, carga, 404 e identificador inválido.
- 4.1: pruebas de foco por teclado en listado y detalle; grilla y detalle usan clases responsive.
- 4.2: `yarn typecheck`, `yarn lint`, `yarn test` (22 archivos, 76 tests), `yarn format:check`, `yarn build` y `openspec validate add-plan-list --strict` en verde.

- 3.4: `PlanDetallePage.test.tsx` verifica «Registrado:» y la fecha formateada en `America/Argentina/Buenos_Aires`.
