# Tasks

## 1. Origen propio

- [x] 1.1 Reemplazar la copia desde la página de planes por un select «Copiar de» dentro del constructor, alimentado por el listado general del profesor que el backend filtra por autor.
- [x] 1.2 Pasar los planes visibles desde `AlumnoFicha` a `PlanBuilderForm` y ofrecer «— desde cero —» como opción inicial; no se usa `useCan` ni una página de planes separada.

## 2. Precarga del constructor

- [x] 2.1 Mantener `copiaPlanId` en el estado de `PlanBuilderForm`; al elegir un origen, `usePlanCopia` carga el detalle con `usePlanById`.
- [x] 2.2 Aplicar `form.reset` una sola vez por origen y mapear objetivo, bloques, días, prescripciones y comentario; dejar `fechaDesde` vacía.
- [x] 2.3 Usar `prescripcionPorDefecto` cuando `rir` o `segundosDeDescanso` vienen nulos, sin convertirlos en `0`.
- [x] 2.4 Mostrar «Cargando plan para copiar…», bloquear el guardado mientras carga y ofrecer «Empezar desde cero» si falla.

## 3. Envío

- [x] 3.1 Enviar la copia como un alta normal con `POST /api/planes`, sin `copiaPlanId`; validar la fecha con Zod y dejar que el backend autorice solapamiento y pertenencia.

## 4. Verificación

- [x] 4.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn build`, `yarn format:check` y `openspec validate add-plan-copy --strict`.

## Evidencia

- 1.1-1.2: `CopiaOrigenField` y `PlanBuilderForm` con el select de planes visibles.
- 2.1-2.4: `PlanBuilderForm.copia.test.tsx` (precarga, 6 semanas, origen fallido) y `plan-copy.test.ts` (nulos y comentario).
- 3.1: `PlanBuilderForm.copia.test.tsx` verifica que el body no incluye `copiaPlanId`.
- 4.1: typecheck, lint, tests, build, formato y OpenSpec en verde.
