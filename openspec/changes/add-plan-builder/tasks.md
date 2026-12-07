# Tasks

## 1. Base de la feature

- [x] 1.1 Mantener en `permissions/permissions.ts` los nombres `plan:crear`, `alumno:consultar`, `ejercicio:consultar` y `objetivo-plan:consultar`; el acceso a las rutas se resuelve por rol con `RequireRole`, sin `RequirePermission`.
- [x] 1.2 Crear `features/planes/types.ts` con los tipos del contrato (`AlumnoAsignado`, `Ejercicio`, `CrearPlanRequest`, `PlanRegistrado`, `PlanListado`, `PlanDetalle`) copiando los campos del backend.
- [x] 1.3 Implementar `features/planes/api/planes.service.ts` con `getAlumnosAsignados`, `createPlan`, `getPlanes` y `getPlanById`; los objetivos viven en `features/objetivos-plan` y los ejercicios en `features/ejercicios`. Probar rutas, parámetros y propagación de errores.

## 2. Estado del servidor y validación

- [x] 2.1 Implementar `useAlumnosAsignados`, `useObjetivosPlan` (en `features/objetivos-plan`) y `useEjercicios` (en `features/ejercicios`) con claves estables de TanStack Query y paginación; probar carga, éxito, error y cambio de filtros.
- [x] 2.2 Implementar `useCreatePlan` con `useMutation` e invalidación de `['planes']` en `onSuccess`; probar que no duplica el envío y propaga `ApiError`.
- [x] 2.3 Definir `schemas/plan.schema.ts` con Zod para fecha `YYYY-MM-DD`, 4 a 12 semanas, bloques no vacíos, 1 a 5 días con fuerza, comentario hasta 1000 y prescripciones completas; probar casos válidos e inválidos.

## 3. Mis alumnos

- [x] 3.1 Implementar `MisAlumnosPage` con búsqueda, paginación, carga, vacío y error; `AlumnoRows` ofrece «Ver planes» y «Seguimiento» (deshabilitado). Probar la interacción con Testing Library.
- [x] 3.2 Montar `/mis-alumnos` con `RequireAuth` y `RequireRole role="Profesor"`; no se agrega `/planes` a la navegación ni se usa `RequirePermission`.

## 4. Constructor dentro de la ficha

- [x] 4.1 Renderizar el constructor dentro de `AlumnoFicha` para el alumno seleccionado, sin una ruta `/planes`; mostrar el estado «alumno no disponible» cuando no corresponda.
- [x] 4.2 Implementar `PlanBaseFields` con alumno, objetivo, fecha desde, duración, días y «Copiar de» como select de planes visibles; probar validación y estados del catálogo.
- [x] 4.3 Implementar `BloqueEjercicios` con `EjercicioSelector` («+ Ejercicio», búsqueda, paginación y selección), lista numerada y papelera; probar búsqueda, selección, orden y eliminación.
- [x] 4.4 Implementar `DiasFuerzaEditor` con pestañas de día, cantidad de 1 a 5 y bloque de fuerza del día activo; probar los límites.
- [x] 4.5 Prevenir ejercicios repetidos en el mismo día (movilidad + core + fuerza) y permitir el mismo ejercicio en días distintos; probar ambos casos.
- [x] 4.6 Implementar `PrescripcionesEditor` con Sem/Series/Cant./RIR, ajuste al cambiar la duración y descanso por defecto; probar el ajuste y la validación.
- [x] 4.7 Integrar «Guardar»/«Cancelar» en `PlanBuilderHeader`, estado pendiente sin doble envío, confirmación y mensajes por código (`PLAN_SOLAPADO`, `ALUMNO_NO_ACTIVO`, `403`, red).
- [x] 4.8 Permitir cambiar el alumno entre los asignados y usar el `alumnoId` del formulario en el alta; probar el cambio sin perder la estructura.
- [x] 4.9 Permitir reordenar arrastrando la fila y quitar con la papelera, sin cruzar bloques; probar el orden enviado y los extremos.
- [x] 4.10 Elegir un plan visible como origen de copia desde el constructor; precargar estructura y prescripciones, dejar la fecha vacía y no enviar el id del origen.

## 5. Verificación

- [x] 5.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn build`, `yarn format:check` y `openspec validate add-plan-builder --strict`; registrar la evidencia por escenario.
- [ ] 5.2 Revisar el listado y el constructor en móvil y escritorio, corrigiendo superposiciones y controles inaccesibles; documentar las vistas comprobadas. Trazabilidad: requisito de accesibilidad y responsive.

## Evidencia

- 1.1-1.3: `planes.service.test.ts`, `objetivos-plan.service.test.ts` y typecheck.
- 2.1-2.3: `useAlumnosAsignados.test.tsx`, `useCreatePlan.test.tsx` y `plan.schema.test.ts`.
- 3.1-3.2: `MisAlumnosPage.test.tsx`.
- 4.1-4.10: `PlanBuilderForm.test.tsx`, `PlanBuilderForm.copia.test.tsx`, `BloqueEjercicios.test.tsx`, `usePlanBlocks.test.ts` y `PlanHistorialSection.test.tsx`.
- 5.1: typecheck, lint, tests, build, formato y OpenSpec en verde.
