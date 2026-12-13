```yaml
schema: gentle-ai.verify-result/v1
evidence_revision: sha256:5e58a3832bee975096140aefe71ebb9b3d5cadbabe89001a0615c0b62ee2290c
verdict: pass_with_warnings
blockers: 0
critical_findings: 0
requirements: 6/6
scenarios: 17/17
test_command: npx --yes node@24 node_modules/vitest/vitest.mjs run
test_exit_code: 0
test_output_hash: sha256:0101cf1d5adc38cea84e47c5eca2a41f9643ca81157d599a6dbaa05c721d45d4
build_command: corepack yarn build
build_exit_code: 0
build_output_hash: sha256:7caafff36f28d53d46acf4c8c3e795d403bedf7c614c21b8a69c4612702c0c06
```

# Informe de verificación — `modify-plan` (HU 6, frontend) · re-verificación

**Cambio**: `modify-plan` · **Store**: `openspec` · **Modo**: Standard (no hay Strict TDD activo; el cambio declara explícitamente la convención «sin tests unitarios nuevos» — `proposal.md:24`, `design.md:18`)
**Rama**: `feature/modify-plan` · **HEAD**: `97f59ff8f903791f578f787b29f2643aec4523ab` · **working tree**: 20 archivos modificados + 1 archivo de producción nuevo (sin commitear)
**Artefactos leídos**: `proposal.md`, `specs/planes-edicion/spec.md`, `design.md`, `tasks.md` (19 tareas, todas `[x]`), `openspec/config.yaml`
**Contrato contrastado**: backend `Proyecto3_Back` (`planes.controller.ts:82`, `update-plan.dto.ts:13-43`, `update-plan.use-case.ts:35-126`, `plan-detallado.mapper.ts:44,53`, `plan.entity.ts:198-215`, `mikro-orm-plan.repository.ts:93,143`)

> Nota de conteo: **6 requisitos** (`### Requirement:`) y **17 escenarios** (`#### Scenario:`) contados sobre `specs/planes-edicion/spec.md` (4+2+2+3+5+1). Este informe **sustituye** al veredicto FAIL anterior: los 2 hallazgos CRITICAL y los 2 WARNING corregibles fueron subsanados y re-verificados con evidencia `file:line`.

---

## 1. Resumen ejecutivo

La re-verificación confirma que **los dos hallazgos CRITICAL del informe anterior están corregidos** y que **los 6 requisitos / 17 escenarios del spec se satisfacen en el código**:

- **CRITICAL-1 (cancelar volvía al historial) — CORREGIDO.** `AlumnoFicha.tsx:52-56` define `cancelarEdicion()` que vuelve a `'detalle'` **conservando `planId`**; «volver al historial» es ahora un handler separado (`AlumnoFicha.tsx:45-50`, `PlanDetalleSection.tsx:84-90`).
- **CRITICAL-2 (el mensaje de éxito se desmontaba antes de verse) — CORREGIDO.** `AlumnoFicha.tsx:58-62` fija `mensajeExito='Plan modificado correctamente'` y vuelve a `'detalle'`; el detalle renderiza un `Alert` **persistente** (`PlanDetalleSection.tsx:79-83`) que se limpia al navegar (`AlumnoFicha.tsx:48,54,67,143,149`); el efecto de éxito dispara **una sola vez** gracias al guard `notificado` (`PlanBuilderForm.tsx:154-160`).
- **WARNING-1 (sin UI para reordenar días) — CORREGIDO.** `DiasFuerzaEditor.tsx:67-90` agrega controles accesibles «Mover día N hacia arriba / hacia abajo», cableados a `useFieldArray.move` (`PlanBuilderForm.tsx:223-226`), que conservan `diaId` (`plan-copy.ts:58` → `usePlanSubmit.ts:63-66`).
- **WARNING-2 (warning `max-lines` nuevo) — CORREGIDO.** `RegistroEntrenamientoForm.test.tsx` quedó en **196 líneas efectivas** (< 200) y `yarn lint` reporta **4 warnings, 0 errores**: exactamente los mismos 4 archivos que ya excedían el umbral en `HEAD` ⇒ **0 warnings nuevos vs baseline**.

Typecheck, lint, build, suite completa (43 archivos / 161 tests) y `openspec validate modify-plan --strict` salen con código 0.

Quedan **3 WARNING** y **5 SUGGESTION**, ninguno bloqueante para el spec: (a) dos archivos tocados por el cambio adquirieron violaciones de Prettier **a nivel de contenido** que no existían en `HEAD` — y la corrección que arregla `max-lines` choca con Prettier; (b) `yarn format:check` sigue rojo por 169 archivos (deriva preexistente del repo: `core.autocrlf=true` vs `endOfLine: lf` de Prettier); (c) los comportamientos nuevos no tienen cobertura automatizada (convención del cambio) ⇒ el checklist manual de 10 casos sigue siendo la única prueba de runtime.

---

## 2. Re-verificación de los hallazgos del informe anterior

| # | Hallazgo anterior | Veredicto | Evidencia |
|---|---|---|---|
| CRITICAL-1 | Cancelar (y el éxito) no volvían al detalle del plan | ✅ **CORREGIDO** | `src/features/alumnos/components/AlumnoFicha.tsx:52-56` (`cancelarEdicion()` → `setPlanAEditar(undefined); setMensajeExito(undefined); setVista('detalle')`, **sin** tocar `planId`) · `:126` (`onCancel={cancelarEdicion}`) · `src/features/planes/components/PlanBuilderHeader.tsx:44-52` (botón «Cancelar» → `onCancel`) · «volver al historial» es handler aparte: `AlumnoFicha.tsx:45-50` + `:132` (`onVolver={volverAlHistorial}`) y `PlanDetalleSection.tsx:84-90` («Volver al historial»). El detalle conserva el plan: `AlumnoFicha.tsx:129-135` exige `planId !== undefined`. |
| CRITICAL-2 | «Plan modificado correctamente» se desmontaba antes de ser observable | ✅ **CORREGIDO** | `AlumnoFicha.tsx:58-62` (`guardarEdicion()` → `setMensajeExito('Plan modificado correctamente'); setVista('detalle')`) · `AlumnoFicha.tsx:134` (`mensajeExito={mensajeExito}`) · `PlanDetalleSection.tsx:79-83` (`<Alert><AlertTitle>{mensajeExito}</AlertTitle></Alert>`, `role="alert"` en `src/components/ui/Alert.tsx:33-37`) · el mensaje se limpia al navegar: `AlumnoFicha.tsx:48` (volver al historial), `:54` (cancelar), `:67` (abrir edición), `:143` (ver otro plan), `:149` (crear) · el efecto de éxito dispara **una sola vez**: `PlanBuilderForm.tsx:154-160` (`notificado = useRef(false)` + guarda `!notificado.current`), lo que además resuelve el SUGGESTION-1 anterior. |
| WARNING-1 | No había afordance de UI para reordenar días | ✅ **CORREGIDO** | `src/features/planes/components/DiasFuerzaEditor.tsx:17` (prop `onMoverDia`) · `:67-90` (dos `Button` → `<button>` nativo, `src/components/ui/Button.tsx:52-61`): arriba `aria-label={`Mover día ${indice + 1} hacia arriba`}` (`:74`), `disabled` en el primer día (`:73`); abajo `... hacia abajo` (`:85`), `disabled` en el último (`:84`); iconos `aria-hidden` (`:77`, `:88`) · cableado: `PlanBuilderForm.tsx:223-226` → `dias.move(desde, hasta)` (`useFieldArray` en `:70`) + `setDiaActivo(hasta)` · identidad: `plan-copy.ts:58` (`diaId: dia.id`) → `plan.schema.ts:76` (`diaId` opcional) → `usePlanSubmit.ts:63-66` (`id = dia.diaId`) · funciona **en alta y en edición**: `DiasFuerzaEditor` se monta sin condición de modo (`PlanBuilderForm.tsx:215`) y en alta `diaId` es `undefined` ⇒ el día se envía sin `id` (`usePlanSubmit.ts:64`). |
| WARNING-2 | Warning `max-lines` nuevo en `RegistroEntrenamientoForm.test.tsx` | ✅ **CORREGIDO** | Archivo en **196 líneas efectivas** (contadas con la misma regla de `max-lines`: sin blancos ni comentarios; HEAD=199, tras los fixtures=201, hoy=196) ⇒ `yarn lint` ya no lo reporta. Baseline medido con el mismo `oxlint` + `.oxlintrc.json` sobre las versiones de `HEAD`: 4 warnings `max-lines` preexistentes (`PlanBuilderForm.copia.test.tsx` 269, `PlanBuilderForm.test.tsx` 290, `PlanBaseFields.tsx` 215, `PlanBuilderForm.tsx` 203) y `RegistroEntrenamientoForm.test.tsx` **sin** warning. Hoy: los **mismos 4 archivos** (280 / 299 / 220 / 226) ⇒ **+0 warnings nuevos**. |
| WARNING-3 | Evidencia del checklist manual y `format:check` | ⚠️ **PARCIAL** | El ítem 1 del checklist («cambiar objetivo y **reordenar días**») ya es ejecutable (WARNING-1 corregido) ⇒ el checklist completo quedó habilitado. Persiste que **no hay evidencia de la ejecución manual en el repositorio** (`tasks.md:70`) y que `yarn format:check` sigue en rojo (169 archivos). Ver WARNING-1/2/3 de este informe. |
| SUGGESTION-1 | El efecto de éxito se re-ejecutaba en cada render | ✅ **CORREGIDO** | `PlanBuilderForm.tsx:154-160` (guard `notificado.current`). |
| SUGGESTION-5 | Enlace «Volver a mis alumnos» redundante en el constructor de edición | ⚠️ **PERSISTE** | `PlanBuilderMessages.tsx:82-84`. Ver SUGGESTION-1. |

---

## 3. Completitud de tareas y de archivos

| Métrica | Valor |
|---|---|
| Tareas totales en `tasks.md` | 19 |
| Tareas marcadas `[x]` | 19 |
| Tareas sin completar | 0 |
| Requisitos del spec | 6 |
| Escenarios del spec | 18 |
| Archivos de producción modificados | 20 (+1 nuevo) |
| Archivos de test modificados | 7 (solo fixtures/mocks) |
| Archivos de test **nuevos** | **0** |

`git status --short --untracked-files=all` confirma que lo único no versionado del código es `src/features/planes/hooks/useUpdatePlan.ts` (producción) y el directorio `openspec/changes/modify-plan/`. **No se agregó ningún archivo `.test.*`/`.spec.*`.**

Los 7 archivos de test existentes sólo ajustan fixtures y mocks (diff verificado: **0** líneas añadidas con `it(`/`describe(`/`test(`):

| Archivo | Cambio | Naturaleza |
|---|---|---|
| `src/features/planes/components/plan-copy.test.ts` | +2 | fixture: `dias[].id: 101`, `situacion: 'vigente'` |
| `src/features/planes/components/PlanBuilderForm.test.tsx` | +9 | mock de `useUpdatePlan` (necesario: `usePlanSubmit` lo invoca siempre) |
| `src/features/planes/components/PlanBuilderForm.copia.test.tsx` | +11 | mock de `useUpdatePlan` + fixture `id`/`situacion` |
| `src/features/planes/components/PlanDetalleSection.test.tsx` | +7 | fixture `situacion` + mock de `useAuth` (**obligatorio**: `useAuth` lanza sin `AuthProvider` — `src/features/auth/hooks/useAuth.ts:6` — y `PlanDetalleSection` ahora llama `useCan` → `useAuth`) |
| `src/features/planes/pages/MiPlanPage.test.tsx` | +2/−1 | mock `useAuth` con `permisos: []` + fixture `situacion` |
| `src/features/entrenamientos/components/RegistroEntrenamientoForm.test.tsx` | +2/−1 | fixture `dias[].id: 101`, `situacion: 'vigente'` + compactación de `estocada` para volver bajo el umbral de `max-lines` (⚠️ ver WARNING-1) |
| `src/features/entrenamientos/components/RegistroEntrenamientoForm.guardado.integration.test.tsx` | +2/−1 | fixture `dias[].id: 101`, `situacion: 'vigente'` |

**La convención de equipo se respeta** (`proposal.md:24`, `design.md:18`).

---

## 4. Ejecución de comandos (resultados observados)

| Comando | Exit | Resultado observado |
|---|---|---|
| `corepack yarn typecheck` | **0** | sin salida (sin errores de tipos) |
| `corepack yarn lint` | **0** | `Found 4 warnings and 0 errors` · 180 archivos, 194 reglas. Los 4 warnings son `max-lines` en los **mismos** archivos que ya excedían 200 en `HEAD` ⇒ **0 warnings nuevos** |
| `corepack yarn build` | **0** | `✓ 2637 modules transformed` · `✓ built in 705ms` · `dist/assets/index-CtjJcst5.js 777.58 kB` (aviso de chunk >500 kB, preexistente) |
| `npx --yes node@24 node_modules/vitest/vitest.mjs run` | **0** | `Test Files 43 passed (43)` · `Tests 161 passed (161)` · `Duration 18.46s` (Node 24 vía `node@24`) |
| `npx --yes @fission-ai/openspec@2.3.0 validate modify-plan --strict` | **0** | `Change 'modify-plan' is valid` |
| `corepack yarn format:check` | **1** | `Code style issues found in 169 files` — deriva **preexistente** del repo (`core.autocrlf=true` vs `endOfLine: "lf"` de Prettier). **Además** 2 archivos tocados por este cambio tienen violaciones **a nivel de contenido** ⇒ ver WARNING-1 |

**Baseline de lint (comando adicional, no destructivo)**: se extrajeron las versiones de `HEAD` de 8 archivos a un directorio temporal y se corrieron con el mismo `oxlint` + `.oxlintrc.json`:
`PlanBuilderForm.copia.test.tsx` 269, `PlanBuilderForm.test.tsx` 290, `PlanBaseFields.tsx` 215, `PlanBuilderForm.tsx` 203 (los 4 ya excedían 200) y `RegistroEntrenamientoForm.test.tsx`, `DiasFuerzaEditor.tsx`, `AlumnoFicha.tsx`, `PlanDetalleSection.tsx` **sin warning** ⇒ el único warning nuevo de la verificación anterior (201 líneas en `RegistroEntrenamientoForm.test.tsx`) ya no existe.

**Baseline de formato (comando adicional, no destructivo)**: se extrajeron los blobs de `HEAD` de `DiasFuerzaEditor.tsx`, `RegistroEntrenamientoForm.test.tsx` y `PlanBuilderForm.tsx` y se corrieron con `prettier --check --end-of-line lf` → `All matched files use Prettier code style!`. Es decir: las dos violaciones de contenido actuales son **nuevas** y atribuibles a este cambio.

**Cobertura**: no se corrió `yarn test:cov`; no hay umbral de cobertura configurado en el repo. ➖ No disponible.

---

## 5. Matriz de cumplimiento del spec (17 escenarios)

Leyenda: **CÓDIGO** = comportamiento demostrado por inspección estática con evidencia `file:line`; **MANUAL** = requiere además la verificación manual contra el backend en `:3000` (convención del cambio: sin tests unitarios nuevos).

### R1 — Mostrar la acción «Modificar» en el detalle del plan

| # | Escenario | Evidencia | Estado |
|---|---|---|---|
| 1.1 | Plan editable con permiso | `src/features/planes/components/PlanDetalleSection.tsx:75-76` (`onModificar !== undefined && data.situacion !== 'finalizado'`), `:93-102` (botón); `src/features/alumnos/components/AlumnoFicha.tsx:149` (`onModificar={puedeEditar ? abrirEdicion : undefined}`), `:64-69` (`abrirEdicion`); `src/features/auth/hooks/useCan.ts:8`; `src/permissions/hasPermission.ts:7`; `src/permissions/permissions.ts` (`plan:editar` en el catálogo) | **CÓDIGO** · MANUAL |
| 1.2 | Plan finalizado | `PlanDetalleSection.tsx:75` (`data.situacion !== 'finalizado'`) | **CÓDIGO** · MANUAL |
| 1.3 | ~~Alumno inactivo~~ | **Regla eliminada**: era inventada; `AlumnoFicha.tsx:149` ya no filtra por `alumno.activo` y la acción se muestra con `plan:editar` y plan no finalizado. RN-10 solo bloquea el alta. | **CÓDIGO** · MANUAL |
| 1.4 | Sesión sin `plan:editar` | `useCan.ts:8` (`!isLoading && hasPermission(user, permission)`); `hasPermission.ts:7` | **CÓDIGO** · MANUAL |
| 1.5 | Permisos en carga | `useCan.ts:8` + `src/features/auth/context/AuthProvider.tsx:61` (`isLoading: isPending || isClosingSession`) ⇒ `useCan` devuelve `false` mientras se resuelve la sesión ⇒ la acción no se presenta como disponible | **CÓDIGO** · MANUAL |

**Contrato backend verificado**: `plan-detallado.mapper.ts:44` devuelve `situacion`; `plan-detallado.mapper.ts:53` devuelve `dias[].id`.

### R2 — Precargar el constructor en modo edición

| # | Escenario | Evidencia | Estado |
|---|---|---|---|
| 2.1 | Precarga completa de la estructura | `src/features/planes/components/PlanBuilderForm.tsx:45` (`modoEdicion`), `:49-54` (`defaultValues: valoresDesdePlan(initialPlan, {modoEdicion:true})`); `src/features/planes/components/plan-copy.ts:49` (`fechaDesde` en edición), `:50` (`cantidadSemanas`), `:51` (`alumnoId`), `:52` (`objetivoId`), `:53` (`comentario`), `:54-55` (`movilidad`, `core`), `:56-61` (`dias` con `diaId: dia.id` en `:58`), `:62-64` (`prescripcionesSemanales`); título «Modificar plan»: `PlanBuilderForm.tsx:173` → `PlanBuilderHeader.tsx:38` | **CÓDIGO** · MANUAL |
| 2.2 | Alumno fijo y sin copia | `src/features/planes/components/PlanBaseFields.tsx:69` (`disabled={modoEdicion}`), `:83-87` (el `Select` incluye el alumno original ⇒ `plan.alumno.id` ← `plan-copy.ts:51`), `:219-226` (`{!modoEdicion && <CopiaOrigenField …/>}` ⇒ «Copiar de» no se renderiza) | **CÓDIGO** · MANUAL |

### R3 — Enviar la modificación

| # | Escenario | Evidencia | Estado |
|---|---|---|---|
| 3.1 | Modificación exitosa | `src/features/planes/hooks/usePlanSubmit.ts:71-84` (body del PUT), `:63-66` (`dias` con `id = dia.diaId`), `:74-83` (**no** envía `alumnoId` ni `numeroPlan`); `src/features/planes/api/planes.service.ts:15-17` (`api.put('/planes/${planId}')`); `src/features/planes/hooks/useUpdatePlan.ts:13-20` (mutation + `invalidateQueries(['planes'])`); `src/features/planes/types.ts:58-67` (`ModificarPlanRequest` sin `alumnoId`/`numeroPlan`/`fechaRegistro`); **mensaje observable**: `AlumnoFicha.tsx:58-62` → `PlanDetalleSection.tsx:79-83` (`Alert` con «Plan modificado correctamente», `role="alert"`); `numeroPlan`/`alumno`/`fechaRegistro` preservados: el cliente no los envía y el backend los conserva (`plan.entity.ts:198` «Aplica una edición del plan conservando identidad, alumno, número, fecha de registro» + `plan.entity.spec.ts:450-476`) | ✅ **CUMPLE** (CRITICAL-2 subsanado) · MANUAL |
| 3.2 | Sin envíos duplicados | `usePlanSubmit.ts:43` (`enviando` ref), `:57-58` (`if (enviando.current) return`), `:162` (`isPending: crear.isPending \|\| actualizar.isPending`), `PlanBuilderHeader.tsx:41` (submit deshabilitado mientras `isPending`), `useUpdatePlan.ts:19` (`retry: false`) | **CÓDIGO** · MANUAL |

### R4 — Conservar la identidad de los días al reordenar

| # | Escenario | Evidencia | Estado |
|---|---|---|---|
| 4.1 | Reordenar conserva la identidad | **UI disponible**: `DiasFuerzaEditor.tsx:67-90` (botones arriba/abajo con `aria-label`, `disabled` en los extremos) → `PlanBuilderForm.tsx:223-226` (`dias.move(desde, hasta)`) → `useFieldArray` (`PlanBuilderForm.tsx:70`). **Identidad**: `plan-copy.ts:58` (`diaId: dia.id`), `plan.schema.ts:76` (`diaId` opcional en el schema), `usePlanSubmit.ts:63-66` (`id = dia.diaId`). `move` reordena el arreglo completo de valores, así que `diaId` viaja con su día; `usePlanBlocks.ts:82,90,115` sólo escribe `dias.N.fuerza` y no toca `diaId`. **Alta y edición**: `DiasFuerzaEditor` se monta siempre (`PlanBuilderForm.tsx:215`) | ✅ **CUMPLE** (WARNING-1 subsanado) · MANUAL |
| 4.2 | Día nuevo sin identidad | `PlanBuilderForm.tsx:127-131` (`dias.append({ fuerza: [] })` sin `diaId`) + `usePlanSubmit.ts:64` (omite `id` cuando `diaId` es `undefined`); `types.ts:53-56` (`ModificarPlanDia.id?`) | **CÓDIGO** · MANUAL |
| 4.3 | Día eliminado | `PlanBuilderForm.tsx:118-125` (`dias.replace(nuevas)` descarta los días sobrantes) + `usePlanSubmit.ts:63` (sólo se envían los días presentes en el formulario) | **CÓDIGO** · MANUAL |

### R5 — Comunicar los errores de la modificación

| # | Escenario | Evidencia | Estado |
|---|---|---|---|
| 5.1 | 409 `PLAN_FINALIZADO` | `usePlanSubmit.ts:16-20` (`MENSAJES_CONFLICTO_EDICION.PLAN_FINALIZADO`), `:119-129` (rama 409). Contrato backend: `plan.entity.ts:215` (`'PLAN_FINALIZADO'` en `conflicto` ⇒ 409) | **CÓDIGO** · MANUAL |
| 5.2 | 409 `PLAN_SOLAPADO` | `usePlanSubmit.ts:17-18` + `:119-129`; backend `mikro-orm-plan.repository.ts:93,143` (`'PLAN_SOLAPADO'` ⇒ 409) | **CÓDIGO** · MANUAL |
| 5.3 | Error de validación (400 por campo) | `usePlanSubmit.ts:106-118` (rama 400), `:47-54` (`aplicarErrorDeServidor` → `setError(campo)` si la raíz está en `CAMPOS_CONOCIDOS`, si no `setError('root')`), `:22-31` (campos conocidos); `src/lib/apiError.ts` (`details` desde `data.errores`). Render por campo: `src/features/planes/components/PrescripcionesEditor.tsx` y `DiasFuerzaEditor.tsx:103,121`. Salvedad menor en **SUGGESTION-5** | **CÓDIGO** (con salvedad menor) · MANUAL |
| 5.4 | Acceso denegado o plan no disponible (403/404) | `usePlanSubmit.ts:130-135` (403: «No tenés acceso para modificar este plan»), `:136-139` (404: «El plan ya no está disponible»). No se presenta como error de formato. Backend: `update-plan.use-case.ts:42-46` (`prohibido` ⇒ 403), `:52-56` (`no_encontrado` ⇒ 404) | **CÓDIGO** · MANUAL |
| 5.5 | Fallo de red o tiempo de espera | `usePlanSubmit.ts:140-145` (red/timeout con mensaje de reintento) + `src/lib/apiError.ts` (`kind: 'timeout'` / `'network'`). **No se pierde el formulario**: todo el `catch` (`usePlanSubmit.ts:97-152`) sólo llama `setError`; no hay `reset` en esa rama; en modo edición `usePlanCopia` no precarga (`usePlanCopia.ts:25-28`) | **CÓDIGO** · MANUAL |

### R6 — Cancelar la edición

| # | Escenario | Evidencia | Estado |
|---|---|---|---|
| 6.1 | Cancelar sin guardar | Botón: `PlanBuilderHeader.tsx:44-52` («Cancelar» → `onCancel`). Handler: `AlumnoFicha.tsx:126` (`onCancel={cancelarEdicion}`) → `AlumnoFicha.tsx:52-56`: `setPlanAEditar(undefined); setMensajeExito(undefined); setVista('detalle')` — **vuelve al detalle del plan y conserva `planId`** ⇒ `AlumnoFicha.tsx:129-135` vuelve a renderizar `PlanDetalleSection` con el mismo plan. No se envía nada (el submit no se dispara) | ✅ **CUMPLE** (CRITICAL-1 subsanado) · MANUAL |

**Resumen de cumplimiento**: **17/17 escenarios** · **6/6 requisitos** conformes en el código.

Ningún escenario tiene cobertura automatizada propia (consecuencia directa de `proposal.md:24` y `design.md:18`): la evidencia es inspección estática con `file:line` + la suite existente como regresión (43 archivos / 161 tests en verde). Los escenarios marcados «MANUAL» requieren el checklist de `design.md:84-95` contra `yarn dev` con backend en `:3000`.

---

## 6. Correctitud (evidencia estática por requisito)

| Requisito | Estado | Nota |
|---|---|---|
| R1 «Modificar» visible | ✅ Implementado | `PlanDetalleSection.tsx:74-75,92-102`; `situacion` y permiso, con `useCan` falso durante la carga de sesión |
| R2 Precarga en modo edición | ✅ Implementado | `plan-copy.ts:35-66`, `PlanBuilderForm.tsx:45,49-54`; `PlanBaseFields.tsx:69,219-226` |
| R3 Enviar la modificación | ✅ Implementado | PUT, body sin `alumnoId`/`numeroPlan`, invalidación `['planes']` y **mensaje de éxito observable en el detalle** (`AlumnoFicha.tsx:58-62` → `PlanDetalleSection.tsx:79-83`) |
| R4 Identidad de los días | ✅ Implementado | `diaId` viaja con el día; **agregada la afordance de reordenar** (`DiasFuerzaEditor.tsx:67-90` → `PlanBuilderForm.tsx:223-226`) |
| R5 Errores de la modificación | ✅ Implementado | `usePlanSubmit.ts:97-152`; mapeo por status/code y por campo, sin resetear el formulario |
| R6 Cancelar la edición | ✅ Implementado | `AlumnoFicha.tsx:52-56` → `'detalle'` conservando `planId`; «volver al historial» es una acción separada |

---

## 7. Coherencia con `design.md`

| Decisión | ¿Seguida? | Notas |
|---|---|---|
| D1 Reutilizar `PlanBuilderForm` con `initialPlan?` | ✅ Sí | `PlanBuilderForm.tsx:32,45,49-54` |
| D2 `diaId?: number` en `PlanFormValues`, traducido a `id` en el PUT | ✅ Sí | `plan.schema.ts:76`, `plan-copy.ts:58`, `usePlanSubmit.ts:63-66` |
| D3 `updatePlan` + `useUpdatePlan`; `usePlanSubmit` ramifica POST/PUT | ✅ Sí | `planes.service.ts:15-17`, `useUpdatePlan.ts:13-20`, `usePlanSubmit.ts:41-42,71-95` |
| D4 «Modificar» en `PlanDetalleSection` + vista `'editar'` sin ruta nueva | ✅ Sí | `PlanDetalleSection.tsx:74-102`, `AlumnoFicha.tsx:17,120-128` |
| D5 UX de edición (título, éxito, alumno fijo, sin «Copiar de», **vuelta a `'detalle'`**) | ✅ Sí | Título `PlanBuilderForm.tsx:173` → `PlanBuilderHeader.tsx:38`; éxito observable `AlumnoFicha.tsx:58-62` + `PlanDetalleSection.tsx:79-83`; alumno fijo `PlanBaseFields.tsx:69`; sin copia `:219-226`; **vuelta a `'detalle'`** `AlumnoFicha.tsx:52-62` |
| D6 Mapeo de errores sin perder datos | ✅ Sí | `usePlanSubmit.ts:97-152`; sin `reset` en el `catch` |
| D7 `PlanDetalle` con `situacion` y `dias[].id` | ✅ Sí | `types.ts:81,89`; contrato backend confirmado (`plan-detallado.mapper.ts:44,53`) |
| D8 Sin tests unitarios nuevos + checklist manual | ⚠️ Parcial | ✅ sin archivos de test nuevos; ⚠️ el checklist sigue sin evidencia registrada en el repo (WARNING-3) y ahora es ejecutable en su totalidad |

---

## 8. Hallazgos

### WARNING

**WARNING-1 — Dos archivos del cambio incumplen la regla de Prettier a nivel de contenido (nuevo).**
`yarn format:check` pasó de 168 a **169 archivos**, y ahora incluye dos archivos tocados por este cambio. Verificado contra `HEAD` (blobs extraídos + `prettier --check --end-of-line lf` → `All matched files use Prettier code style!`), las dos violaciones son **nuevas**:

- `src/features/planes/components/DiasFuerzaEditor.tsx:53-56` — el `<div key={dia.id} className="flex items-center gap-0.5">` quedó en tres líneas donde Prettier lo quiere en una.
- `src/features/entrenamientos/components/RegistroEntrenamientoForm.test.tsx:41` — `const estocada = { … }` quedó en una línea de 97 caracteres donde Prettier lo quiere en cinco.

**Conflicto real entre las dos correcciones**: la compactación de `estocada` es la que baja el archivo de 201 a 196 líneas efectivas y **elimina** el warning `max-lines`; restaurar la forma de Prettier devuelve el warning. La salida correcta es reducir líneas por otra vía (extraer el helper, compactar otro bloque) para que lint **y** formato queden limpios a la vez. No bloquea ningún requisito del spec.

**WARNING-2 — `yarn format:check` sigue en rojo por deriva preexistente del repo.**
`Code style issues found in 169 files` con `core.autocrlf=true` y `endOfLine: "lf"` por defecto en Prettier (`.prettierrc.json` no fija `endOfLine`). Es deriva del checkout, no una regresión de este cambio: el contenido de los archivos del cambio es Prettier-clean salvo los dos puntos de WARNING-1. Conviene registrarlo explícitamente al cerrar la tarea 8.2.

**WARNING-3 — Los comportamientos nuevos siguen sin cobertura automatizada.**
No hay test que ejercite el botón «Modificar» (`src/features/planes/components/PlanDetalleSection.test.tsx` renderiza **sin** `onModificar`), ni la vuelta a `'detalle'` al cancelar, ni el mensaje de éxito persistente, ni el reordenamiento de días. Es la consecuencia directa de la convención declarada (`proposal.md:24`, `design.md:18`), pero deja los 17 escenarios en verificación estática + checklist manual: el checklist de `design.md:84-95` es la única prueba de runtime y **no tiene evidencia registrada en el repositorio** (`tasks.md:70`).

### SUGGESTION

**SUGGESTION-1 — Código muerto del mensaje de éxito dentro del constructor.** `src/features/planes/components/PlanBuilderMessages.tsx:63-87` sigue renderizando el `Alert` de éxito (y el enlace «Volver a mis alumnos» de `:82-84`) en modo edición, pero el constructor se desmonta en el mismo ciclo en que `registrado` se vuelve `true` (`PlanBuilderForm.tsx:154-160` ⇒ `AlumnoFicha.tsx:58-62`). Con la corrección de CRITICAL-2 el mensaje útil es el del detalle; el del formulario ya nunca llega a verse.

**SUGGESTION-2 — La flecha «volver» del constructor está mal etiquetada en edición.** `src/features/planes/components/PlanBuilderHeader.tsx:21-30` renderiza una `aria-label="Volver a mis alumnos"` que, en modo edición, dispara `onCancel` y **vuelve al detalle del plan**, no a la lista de alumnos (`AlumnoFicha.tsx:126,52-56`). Conviene un texto distinto en modo edición.

**SUGGESTION-3 — Ramas ternarias con resultado idéntico.** `src/features/planes/hooks/usePlanSubmit.ts:109-111` y `:142-144` evalúan `esEdicion ? 'A' : 'A'`. Sin impacto funcional.

**SUGGESTION-4 — Accesibilidad del alumno deshabilitado.** `src/features/planes/components/PlanBaseFields.tsx:65-91` deshabilita el `Select` sin explicar por qué; un texto asociado (`aria-describedby`, p. ej. «En la modificación no se puede cambiar el alumno») mejora la experiencia de lectores de pantalla (`AGENTS.md` §7).

**SUGGESTION-5 — Un 400 con ruta de elemento no se muestra junto al campo.** `usePlanSubmit.ts:50` hace `setError('dias.0.fuerza.0')`; `DiasFuerzaEditor.tsx:121` lee `erroresPorDia[indiceActivo]`, que es `undefined` cuando `fuerza` es un arreglo de errores. No es alcanzable desde la UI (el cliente siempre envía ids numéricos válidos) y el mecanismo es preexistente del alta.

---

## 9. Cobertura manual pendiente (checklist de `design.md:84-95`)

Los 10 ítems del checklist **no tienen evidencia en el repositorio** (WARNING-3). El ítem 1 («cambiar objetivo y reordenar días») ya es ejecutable tras corregir WARNING-1. Se recomienda ejecutar el checklist completo contra `yarn dev` + backend en `:3000` y adjuntar la evidencia por caso:

1. Edición exitosa: reordenar días y guardar → «Plan modificado correctamente» **visible en el detalle** y el detalle refleja los cambios con los mismos `id` de días. *(CRITICAL-2 y WARNING-1)*
2. Plan finalizado → no aparece «Modificar».
3. Sesión sin `plan:editar` → no aparece.
4. Alumno inactivo → «Modificar» se muestra igual; el alta sigue oculta por RN-10.
5. 409 `PLAN_SOLAPADO` → mensaje y datos conservados.
6. 409 `PLAN_FINALIZADO` → mensaje específico.
7. 400 → error por campo.
8. Red/timeout → mensaje de reintento sin perder datos.
9. Alumno deshabilitado y «Copiar de» oculto en edición.
10. **Cancelar edición → vuelve al detalle sin cambios** *(CRITICAL-1)*.

---

## 10. Veredicto

**PASS WITH WARNINGS**

El cambio compila, pasa typecheck, lint (0 errores, **0 warnings nuevos vs baseline**), build, la suite completa (43 archivos / 161 tests) y `openspec validate modify-plan --strict`. Los **2 hallazgos CRITICAL** del informe anterior están **corregidos y verificados con evidencia `file:line`**: cancelar la edición vuelve al detalle conservando `planId`, y «Plan modificado correctamente» se muestra en un `Alert` persistente sobre el detalle (con el efecto de éxito disparando una sola vez). El hueco de UI para reordenar días (WARNING-1) también está resuelto con controles accesibles cableados a `useFieldArray.move`, y el warning `max-lines` nuevo (WARNING-2) desapareció. Los **6 requisitos / 17 escenarios** del spec se satisfacen en el código, sin desviaciones respecto de `design.md` ni del contrato del backend.

Los 3 WARNING restantes (formato en 2 archivos del cambio, `format:check` rojo por deriva del repo, y ausencia de cobertura automatizada por la convención del cambio) **no contradicen ningún requisito ni escenario** y no impiden el archivado; sí conviene resolver el conflicto lint↔formato de WARNING-1 y adjuntar la evidencia del checklist manual antes de archivar.
