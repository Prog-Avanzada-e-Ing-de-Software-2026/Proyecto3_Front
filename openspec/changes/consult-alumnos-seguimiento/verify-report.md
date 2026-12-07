```yaml
schema: gentle-ai.verify-result/v1
evidence_revision: sha256:4fdd153b2b62711b9646c5bdaefb9562985a1e3e6db66b189d701601618bc0aa
verdict: pass_with_warnings
blockers: 0
critical_findings: 0
requirements: 7/7
scenarios: 11/11
test_command: npx --yes node@24 node_modules/vitest/vitest.mjs run
test_exit_code: 0
test_output_hash: sha256:4b18295e5b007cc9efa03382ec26c257d5372b46991458706e00b8d47a2b6be9
build_command: corepack yarn build
build_exit_code: 0
build_output_hash: sha256:06393012402dee282ea44342a5e0ee5299d1e9c574c40f9e26c6d956b5d670ef
```

# Informe de verificación: consult-alumnos-seguimiento (frontend · HU 5)

**Cambio**: `consult-alumnos-seguimiento` — repositorio `proyecto3_front`
**Rama**: `feature/consult-alumnos-seguimiento` (HEAD `29a88eb`, cambio sin commitear en el working tree)
**Modo de verificación**: verificación estática + suite existente como regresión + checklist manual (sin tests unitarios nuevos, por decisión explícita del equipo)
**Store de artefactos**: openspec → `openspec/changes/consult-alumnos-seguimiento/verify-report.md`
**Alcance**: exclusivamente frontend. El backend (`GET /api/planes/seguimiento`) ya fue verificado por separado en `proyecto3_back` y se usa aquí solo como contrato de referencia.

## 1. Resumen

Los 7 requisitos y los 11 escenarios del delta `specs/planes-seguimiento/spec.md` tienen implementación en el código aplicado, con evidencia `archivo:línea`. Los 4 comandos de verificación se ejecutaron y quedaron en verde: `typecheck` (exit 0, sin salida), `lint` (exit 0, 4 warnings preexistentes y ninguno del cambio), `build` (exit 0) y la suite completa de Vitest bajo Node 24 (36 archivos, 131 tests, 0 fallos). No hay hallazgos CRITICAL. Quedan 4 WARNING y 8 SUGGESTION, de los cuales dos afectan la experiencia observable y exigen confirmación manual en el navegador.

## 2. Completitud

| Métrica | Valor |
|---|---|
| Tareas totales (`tasks.md`) | 13 |
| Tareas completas (`- [x]`) | 13 |
| Tareas incompletas (`- [ ]`) | 0 |
| Requisitos en el delta | 7 |
| Escenarios en el delta | 11 |
| Archivos de producción modificados/nuevos | 8 |
| Archivos `.test.*` nuevos | 0 |

Tareas verificadas una por una: 1.1–1.4 (contrato y capa de datos), 2.1–2.4 (pantalla), 3.1–3.3 (ruta, navegación y suite existente), 4.1–4.2 (verificación). Todas las casillas están marcadas.

## 3. Ejecución de comandos (resultados observados)

### `corepack yarn typecheck`

```
EXITCODE=0
stdout/stderr: (vacío, 0 bytes)
SHA256(salida)=e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
```

`tsc -b --pretty false` sin errores ni salida.

### `corepack yarn lint`

```
EXITCODE=0
Found 4 warnings and 0 errors.
Finished in 395ms on 162 files with 194 rules using 12 threads.
SHA256(salida)=cc5ccdf25353a9d5386ecd985f588cbc48216a65e6658d71892b3ab227232f2f
```

Los 4 warnings son `max-lines` y **ninguno pertenece a este cambio**:

| Archivo avisado | Líneas | ¿Tocado por el cambio? |
|---|---|---|
| `src/features/planes/components/PlanBuilderForm.test.tsx` | 290 | No |
| `src/features/planes/components/PlanBuilderForm.copia.test.tsx` | 269 | No |
| `src/features/planes/components/PlanBuilderForm.tsx` | 203 | No |
| `src/features/planes/components/PlanBaseFields.tsx` | 215 | No |

`AlumnosSeguimientoPage.tsx` (129 líneas) y `useAlumnosSeguimiento.ts` (9 líneas) no generan avisos.

### `corepack yarn build`

```
EXITCODE=0
✓ 2623 modules transformed.
dist/assets/index-D8NhXheS.js   694.20 kB │ gzip: 218.13 kB
✓ built in 854ms
SHA256(salida)=06393012402dee282ea44342a5e0ee5299d1e9c574c40f9e26c6d956b5d670ef
```

Único aviso: `Some chunks are larger than 500 kB after minification` — preexistente del bundle, no introducido por este cambio. `dist/` está en `.gitignore` (`.gitignore:11`), la build no ensucia el working tree.

### `npx --yes node@24 node_modules/vitest/vitest.mjs run`

```
EXITCODE=0
Test Files  36 passed (36)
     Tests  131 passed (131)
Duration    23.41s
SHA256(salida)=4b18295e5b007cc9efa03382ec26c257d5372b46991458706e00b8d47a2b6be9
```

Suite existente en verde, sin regresiones. Los `stderr` de `Select is changing from uncontrolled to controlled` provienen de `PlanBuilderForm*.test.tsx`, preexistentes. El ajuste de `src/App.test.tsx` (tarea 3.3) es la única modificación de tests y su caso pasa.

### `npx --yes @fission-ai/openspec@2.3.0 validate consult-alumnos-seguimiento --strict`

```
EXITCODE=0
Change 'consult-alumnos-seguimiento' is valid
SHA256(salida)=ec6337c26a52fb8013c35e451bdb2a443070e5ea1afd6cc3d1c07599b83c206e
```

## 4. Matriz de cumplimiento de escenarios

Leyenda: **PROBADO POR CÓDIGO** = la rama de código que produce el comportamiento está presente y es alcanzable; **MANUAL** = el escenario necesita además la confirmación visual en el navegador contra el backend real (`tasks.md:25`, ítems a–j).

| # | Requisito | Escenario | Evidencia `archivo:línea` | Estado |
|---|---|---|---|---|
| S1 | R1 | Lista con alumnos en seguimiento | `App.tsx:76-77` monta la página en la ruta; `AlumnosSeguimientoPage.tsx:105-126` renderiza `<Table>` con una fila por `items`; `Table.tsx:89-106` mapea `<tr>` por fila con `id: alumno.id` (`AlumnosSeguimientoPage.tsx:110`); `useAlumnosSeguimiento.ts:6-7` + `planes.service.ts:34-37` consumen `GET /planes/seguimiento` con `params:{dias}` sobre `baseURL` con prefijo `/api` (`api.config.ts:2`) | PROBADO POR CÓDIGO · MANUAL (datos reales) |
| S2 | R1 | Estado y fecha de fin | `sin_plan` → `Badge variant="destructive"` «Sin plan» (`AlumnosSeguimientoPage.tsx:113-116`); `por_terminar` → `Badge variant="secondary"` «Por terminar» (`:117-121`); `fechaFin` `null` → «—» (`:17-18`) y `YYYY-MM-DD` → `dd/MM/yyyy` por split sin `new Date` (`:19-22`); contrato confirmado contra backend: `alumnos-seguimiento.result.ts` y e2e `test/planes.e2e-spec.ts` (`fechaFin` = `YYYY-MM-DD`, `null` en `sin_plan`) | PROBADO POR CÓDIGO · MANUAL (Badge) |
| S3 | R2 | Valor por defecto | `useState(7)` (`AlumnosSeguimientoPage.tsx:27`); input controlado `value={dias}` (`:73`) → muestra 7; la clave `['planes','seguimiento',{dias}]` (`useAlumnosSeguimiento.ts:6`) consulta con `dias=7`; default del backend también 7 (`seguimiento-query.dto.ts:5,17`) | PROBADO POR CÓDIGO · MANUAL (network tab) |
| S4 | R2 | Cambio del horizonte | `handleDiasChange` acepta solo enteros ≥ 1 (`:31-40`); el cambio de `dias` recompone la clave de query (`useAlumnosSeguimiento.ts:6`) → refetch automático sin `refetch` manual; `min={1} step={1}` (`:71-72`) | PROBADO POR CÓDIGO · MANUAL (network tab) |
| S5 | R3 | Sin alumnos en seguimiento | `items` vacío → `<EmptyState title="Sin alumnos en seguimiento" />` (`AlumnosSeguimientoPage.tsx:101-103`) | PROBADO POR CÓDIGO · MANUAL |
| S6 | R4 | Carga | `<output className="block">Cargando alumnos…</output>` (`AlumnosSeguimientoPage.tsx:78`); con `dias` distinto la clave nueva queda `pending`+`fetching` → `isLoading` true y la tabla se oculta (`:101,105`) | PROBADO POR CÓDIGO · MANUAL |
| S7 | R4 | Error de acceso (401/403) | Distinción implementada: `error instanceof ApiError && (status===401\|\|403)` (`AlumnosSeguimientoPage.tsx:59-60`) → título «Acceso denegado o sesión expirada» (`:83-85`) + botón «Reintentar» (`:94-96`). El `Alert` es `variant="destructive"` (`:81`), como exige el spec (no el `QueryFailure` por defecto). **Riesgo W3**: el interceptor global de `src/lib/refreshInterceptor.ts:71-99` intercepta el 401 e intenta `POST /auth/refresh` antes de propagarlo; si el refresh falla, `AuthProvider.tsx:52-55` limpia la sesión y `RequireAuth.tsx:23` redirige a `/login`, con lo que el mensaje de la pantalla puede no llegar a verse. La rama 403 es limpia y alcanzable | PROBADO POR CÓDIGO (parcial en 401) · **MANUAL OBLIGATORIO (401)** |
| S8 | R4 | Error genérico (500 / red) | Título «No se pudieron cargar los alumnos» + mensaje del error + «Reintentar» (`AlumnosSeguimientoPage.tsx:85-96`); la lista vacía no se presenta como ausencia de alumnos: el `EmptyState` está condicionado por `!isError` (`:101`) y la tabla por `!isError` (`:105`). 500 no se reintenta (el `retry` global solo reintenta errores de red: `AppProviders.tsx:13-16`) | PROBADO POR CÓDIGO · MANUAL |
| S9 | R5 | Tabla de solo lectura | Encabezados `['Alumno','Estado','Fecha de fin']` (`AlumnosSeguimientoPage.tsx:108`); las celdas son nombre, `Badge` y fecha (`:111-123`); no hay columna de acciones, ni `Button`, ni enlaces, ni `DropdownMenu` en las filas ni en la página | PROBADO POR CÓDIGO · MANUAL (revisión visual) |
| S10 | R6 | Sin permiso `plan:consultar` | Enlace: `Destination.permission?: Permission` (`navigation.ts:21`), destino marcado con `permission: 'plan:consultar'` (`:47`) y filtro en `getVisibleDestinations` (`:67-70`) → el enlace no aparece ni en Inicio (`App.tsx:27-29`) ni en la barra de navegación. Página: `useCan('plan:consultar')` (`AlumnosSeguimientoPage.tsx:26`) → aviso «Acceso denegado» sin renderizar tabla ni estados de datos (`:42-56`). `useCan` devuelve `false` mientras `isLoading` (`useCan.ts:8`), pero `RequireAuth.tsx:8-22` impide montar la pantalla hasta que la sesión está confirmada, así que no hay destello falso de denegación. **Riesgos W2/W4**: la consulta se dispara igual (`:28-29` se ejecuta antes del corte de `:42`) y la URL directa alcanza el shell de la pantalla | PROBADO POR CÓDIGO (parcial) · **MANUAL OBLIGATORIO (URL directa)** |
| S11 | R7 | Verificación manual sin tests unitarios | Cero archivos `.test.*` nuevos: `git status` muestra solo `src/App.test.tsx` **modificado** (tarea 3.3) y dos fuentes nuevas. Checklist manual presente en `proposal.md:69-87` (8 casos + comandos) y `tasks.md:25` (10 puntos a–j); `design.md:72` (Decisión 6) | PROBADO POR CÓDIGO |

**Resumen de cumplimiento**: 11/11 escenarios con evidencia de código; 9 de ellos requieren además la confirmación manual listada en la columna de estado; 2 (S7 y S10) tienen una rama parcialmente verifiable y dependen de la ejecución manual para cerrarse.

## 5. Corrección (evidencia estática)

| Requisito | Estado | Notas |
|---|---|---|
| R1 Consultar alumnos sin plan o por vencer | ✅ Implementado | `types.ts:75-85` (contrato verbatim), `planes.service.ts:30-38` (envoltura `{items}` sin transformar), `useAlumnosSeguimiento.ts:5-8`, `AlumnosSeguimientoPage.tsx:105-126`, `App.tsx:76-77` |
| R2 Selector del horizonte de días | ✅ Implementado | `AlumnosSeguimientoPage.tsx:27,31-40,66-76`; `useAlumnosSeguimiento.ts:6` |
| R3 Estado vacío | ✅ Implementado | `AlumnosSeguimientoPage.tsx:101-103` |
| R4 Carga y error con reintento | ✅ Implementado | `AlumnosSeguimientoPage.tsx:59-60,78,80-99` |
| R5 Sin acciones de edición ni eliminación | ✅ Implementado | `AlumnosSeguimientoPage.tsx:105-126` (sin columna de acciones) |
| R6 Visibilidad por `plan:consultar` | ✅ Implementado | `navigation.ts:21,47,67-70` + `AlumnosSeguimientoPage.tsx:26,42-56` |
| R7 Verificación manual sin tests unitarios | ✅ Implementado | 0 archivos de test nuevos; `proposal.md:69-87`, `tasks.md:25` |

## 6. Coherencia con el diseño

| Decisión de `design.md` | ¿Se sigue? | Notas |
|---|---|---|
| D1 — `getSeguimiento` en `planesService` + tipos verbatim | ✅ Sí | `planes.service.ts:30-38`, `types.ts:75-85`; sin Zod, sin mapeo adicional |
| D2 — `useQuery` con clave `['planes','seguimiento',{dias}]`, sin `staleTime`/`retry`/`enabled` propios | ✅ Sí | `useAlumnosSeguimiento.ts:5-8` |
| D3 — `useState<number>(7)` + `Input type="number" min={1} step={1}` controlado | ✅ Sí | `AlumnosSeguimientoPage.tsx:27,68-75` |
| D3 — columnas `Alumno/Estado/Fecha de fin`, `id: alumno.id` | ✅ Sí | `AlumnosSeguimientoPage.tsx:108-110` |
| D3 — Badge `destructive` «Sin plan» / `secondary` «Por terminar» | ✅ Sí | `AlumnosSeguimientoPage.tsx:113-121` |
| D3 — fecha `dd/MM/yyyy` por split de string, `null` → «—», sin `new Date` | ✅ Sí | `AlumnosSeguimientoPage.tsx:17-23` |
| D3 — carga con `<output>`, error con `Alert destructive` + «Reintentar», vacío con `EmptyState` | ✅ Sí | `AlumnosSeguimientoPage.tsx:78,80-99,101-103` |
| D4 — ruta mapeada en `App.tsx` | ✅ Sí | `App.tsx:76-77` |
| D5 — gate `useCan` en la página + filtro por permiso en `getVisibleDestinations` | ✅ Sí | `AlumnosSeguimientoPage.tsx:26,42-56`; `navigation.ts:61-72` |
| D6 — sin tests nuevos, verificación manual | ✅ Sí | 0 archivos `.test.*` nuevos |
| Import cruzado por barrel público de `planes` | ✅ Sí | `AlumnosSeguimientoPage.tsx:14` importa de `../../planes`; `planes/index.ts:6` exporta el hook |

**Desviación de coherencia detectada**: la tabla «File Changes» de `design.md:84-91` enumera 6 archivos y **no incluye `src/App.test.tsx`**, que la propia tarea 3.3 (`tasks.md:21`) exige modificar y que efectivamente fue modificado. Ver S4.

## 7. Hallazgos

### CRITICAL

Ninguno.

### WARNING

**W1 — La consulta de seguimiento se dispara aunque la sesión no tenga `plan:consultar`.**
`AlumnosSeguimientoPage.tsx:28-29` llama a `useAlumnosSeguimiento(dias)` antes del corte de permiso de `:42`. El hook monta la query y emite `GET /api/planes/seguimiento?dias=7`; el backend responde 403 (`planes.controller.ts` con `@RequierePermiso(NOMBRES_PERMISO.PLAN_CONSULTAR)`) y la respuesta se descarta sin renderizarse. No es una fuga de información (la tabla nunca se dibuja) y AGENTS.md §5.2 recuerda que la visibilidad por permisos es UX, no seguridad, pero genera una llamada y un error 403 garantizados por cada visita directa por URL de una sesión sin permiso. *Mitigación*: `enabled: can` en el hook o pasar el flag de permiso a `useAlumnosSeguimiento`.

**W2 — El escenario 401/403 requiere confirmación manual obligatoria.**
`AlumnosSeguimientoPage.tsx:59-60` implementa la distinción, pero `src/lib/refreshInterceptor.ts:71-99` intercepta el 401 y reintenta tras `POST /auth/refresh`; si el refresh falla, `AuthProvider.tsx:52-55` → `updateSession(null)` → `RequireAuth.tsx:23` redirige a `/login` y la página se desmonta antes de mostrar «Acceso denegado o sesión expirada» + «Reintentar». La rama 403 es limpia. El checklist manual `tasks.md:25(h)` debe confirmar por separado el 403 (mensaje visible) y el 401 (redirección a login o mensaje en pantalla, según corresponda).

**W3 — La URL directa alcanza el shell de la pantalla sin el permiso.**
El escenario S10 dice «la aplicación no muestra ni permite alcanzar la pantalla». El enlace no se muestra (`navigation.ts:67-70`) y los datos no se renderizan (`AlumnosSeguimientoPage.tsx:42-56`), pero la ruta solo está protegida por rol (`App.tsx:65` → `RequireRole`), así que un Profesor sin `plan:consultar` que escriba la URL ve el encabezado de la pantalla más el aviso «Acceso denegado». El comportamiento está cubierto por `tasks.md:25(i)` («entrar por URL directa no muestra datos») y por `design.md:114`, es decir, es una decisión registrada; se señala para que el equipo confirme que la redacción del spec se considera satisfecha.

**W4 — La tarea 4.1 está marcada como completada sin evidencia adjunta.**
`tasks.md:25` da por ejecutado el checklist manual de 10 puntos contra `yarn dev` y el backend real. En el repositorio no hay evidencia de esa ejecución (ni capturas, ni notas, ni bitácora). Por eso los escenarios S1–S6, S8 y S9 quedan como **PROBADO POR CÓDIGO + MANUAL pendiente**, y no como verificados en runtime.

### SUGGESTION

**S1 — `proposal.md:80` quedó desactualizado respecto de la implementación.** El checklist manual dice «Solo se muestra cuando `estado === 'por_terminar'` y `fechaFin !== null`», pero la implementación siempre renderiza la celda y usa «—» como marcador de valor ausente (`AlumnosSeguimientoPage.tsx:17-18,122`), que es lo que fijan `design.md:51` y `tasks.md:13`. Ajustar esa línea del proposal evita un falso reporte de defecto durante la verificación manual.

**S2 — Un refetch por pulsación de tecla.** Cada dígito aceptado cambia `dias` y con él la clave de query (`AlumnosSeguimientoPage.tsx:31-40` + `useAlumnosSeguimiento.ts:6`): escribir «30» emite `dias=3` y después `dias=30`. Es correcto según el spec, pero se puede evitar con commit en `blur` o un debounce.

**S3 — Import profundo en `App.tsx`.** `App.tsx:23` importa `AlumnosSeguimientoPage` desde `features/alumnos/pages/...`, mientras `App.tsx:22` importa `MisAlumnosPage` desde el barrel `features/alumnos`. Exportar la página en `src/features/alumnos/index.ts` deja ambos caminos homogéneos y respeta la API pública por feature.

**S4 — `design.md:84-91` no registra `src/App.test.tsx`**, que la tarea 3.3 sí modifica. Conviene agregarlo a la tabla de archivos para que el design refleje el diff real.

**S5 — `formatFechaFin` (`AlumnosSeguimientoPage.tsx:17-23`) es un helper local.** No reutiliza `src/lib/formatFechaArgentina.ts`, pero ese formateador convierte con zona horaria y `new Date`, exactamente lo que el diseño quiso evitar para una fecha sin hora; el helper local está justificado. Como mejora de ubicación, podría convivir en `src/lib/` junto al existente para facilitar el descubrimiento.

**S6 — Cobertura automatizada del caso «enlace oculto sin permiso».** `src/App.test.tsx:198-211` solo comprueba el caso con `plan:consultar` presente. El caso inverso (enlace ausente) queda sin cubrir, coherente con la convención de no agregar tests de frontend, pero queda registrado como hueco consciente.

**S7 — Los criterios de éxito del `proposal.md:107-111` siguen sin marcar.** Cuatro de los cinco se cumplen con la evidencia de este informe; el quinto (verificación manual completa) depende de la ejecución pendiente de W4.

**S8 — Aviso de tamaño de bundle en la build.** `dist/assets/index-*.js` queda en 694 kB y Vite avisa por encima de 500 kB. Es preexistente y ajeno a este cambio; queda anotado solo para que no se confunda con una regresión.

## 8. Veredicto

**PASS WITH WARNINGS**

Los 7 requisitos y los 11 escenarios del delta están implementados y con evidencia `archivo:línea`; `typecheck`, `lint`, `build`, la suite completa de Vitest (131 tests) y `openspec validate --strict` están en verde, y no se agregaron tests unitarios de frontend. Los 4 WARNING no contradicen ningún escenario: dos señalan ramas que solo la ejecución manual puede cerrar (401 y URL directa), uno es una llamada innecesaria con sesión sin permiso y uno recuerda que el checklist manual de la tarea 4.1 no tiene evidencia adjunta. Cierre condicionado a la ejecución del checklist manual `tasks.md:25` (ítems a–j) contra el backend real; sin ese paso, la verificación es de cumplimiento estático, no de comportamiento observado en el navegador.
