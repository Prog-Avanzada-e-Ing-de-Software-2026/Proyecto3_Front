# Design: Consulta de alumnos sin plan o por vencer (HU 5 · RN-40)

## Enfoque técnico

Pantalla de solo consulta para Profesor que consume `GET /api/planes/seguimiento?dias=N` y lista alumnos con estado `sin_plan` o `por_terminar`. Sigue el flujo `Page → Hook → planesService → lib/api`. La autorización real la valida el backend; el frontend limita la visibilidad por rol.

## Decisiones de arquitectura

### Decisión 1 — Service `getSeguimiento` y tipos

| Opción | Tradeoff | Decisión |
|---|---|---|
| `getSeguimiento(dias)` en `planesService` + tipos en `planes/types.ts` | El endpoint es `/planes/seguimiento`: pertenece a la capacidad `planes` | **Elegida** |
| `getSeguimiento` en `alumnos.service.ts` | Desalinea la frontera HTTP por feature (estructura §3.1) | Descartada |
| Zod para validar la respuesta | YAGNI: contrato simple, backend autoritativo, sin formulario | Descartada |

Tipos (campos verbatim del contrato, AGENTS.md §4):

```ts
export type SeguimientoEstado = 'sin_plan' | 'por_terminar';
export interface SeguimientoAlumno {
  alumno: { id: number; nombre: string };
  estado: SeguimientoEstado;
  fechaFin: string | null;
}
export interface SeguimientoResponse { items: SeguimientoAlumno[]; }
```

Service: `getSeguimiento(dias, signal?): Promise<SeguimientoResponse>` → `api.get('/planes/seguimiento', { params: { dias }, signal })`. Se conserva el sobre `{ items }` (fiel al contrato, como `Page<T>`). Sin Zod, sin mapeo adicional.

### Decisión 2 — Hook `useAlumnosSeguimiento(dias)`

| Opción | Tradeoff | Decisión |
|---|---|---|
| `useQuery` con `queryKey: ['planes','seguimiento',{dias}]` | Consistente con `usePlanes` (`['planes','listado',…]`) | **Elegida** |
| `staleTime`/`retry` por hook | Contradice AGENTS.md §5 (heredar global: 60 s, retry solo red) | Descartada |
| `enabled: dias >= 1 && dias <= 365` | Defensivo innecesario: el selector garantiza `1 ≤ dias ≤ 365` | Descartada |
| `keepPreviousData` | No hay paginación | Descartada |

`queryFn: ({ signal }) => planesService.getSeguimiento(dias, signal)`. El cambio de `dias` en la clave dispara el refetch automáticamente (no hace falta `refetch` manual).

### Decisión 3 — Página `AlumnosSeguimientoPage`

| Opción | Tradeoff | Decisión |
|---|---|---|
| `dias` (`number`, default 7) para el query + `diasTexto` (`string`) para el input; se aplica al salir del campo o con Enter | Separa el texto en edición del valor aplicado: tipear no dispara consultas intermedias y el query solo corre con un valor válido | **Elegida** |
| `onChange` aplicando cada entero válido | Dispara una consulta por cada tecla válida y complica editar valores intermedios | Descartada |
| Estado como `string` y parseo en el hook al consultar | Deja pasar valores inválidos al query | Descartada |
| Confiar solo en el atributo HTML `max` | No impide por sí solo actualizar el estado ni emitir una consulta fuera de rango | Descartada |

`<Input type="number" min={1} max={365} step={1}>` es controlado por `diasTexto`. `onChange` solo actualiza el texto; `applyDias` se ejecuta en `onBlur` y en `onKeyDown` (Enter). Si el texto es un entero entre 1 y 365, aplica `dias` y normaliza `diasTexto`. Si no, restaura `diasTexto` a `String(dias)` y muestra un mensaje breve de validación (`FieldError` + `aria-invalid`). La clave de `useAlumnosSeguimiento` cambia solo cuando cambia `dias`, así que no se emiten consultas intermedias mientras se tipea.

El máximo de **365 días** se coordinó con el cambio backend PR #28 (hallazgo 6.4.1). El atributo `max` comunica la restricción al control y `applyDias` la aplica también al estado: ante `N > 365` conserva el valor anterior y no dispara una consulta con el valor rechazado. La validación definitiva permanece en el backend.

- Columnas `Table`: `['Alumno','Estado','Fecha de fin']`; fila `id: alumno.id`, celdas `[alumno.nombre, <Badge/>, fecha]`.
- Badge: `sin_plan` → `destructive` + texto «Sin plan»; `por_terminar` → `secondary` + «Por terminar».
- Fecha: `fechaFin` (día `YYYY-MM-DD`) → `dd/MM/yyyy` por split de string (sin `new Date`, evita el corrimiento de zona — ver `rango-fechas.schema.ts`); `null` → «—».
- Carga: `<output>Cargando alumnos…</output>` (patrón `MisAlumnosPage`).
- Error: `<Alert variant="destructive">` + `Reintentar` (`refetch`); 401/403 (`error instanceof ApiError && (status===401||403)`) → mensaje de acceso/sesión; resto → mensaje genérico.
- Vacío: `<EmptyState title="Sin alumnos en seguimiento" />` cuando `items` vacío (no el prop `empty` del `Table`).

### Decisión 4 — Ruta en `App.tsx`

La ruta **no está montada**: hoy cae en `PlaceholderPage`. `navigation.ts` ya declara el destino de Profesor (correcto). Se agrega el caso `path === '/alumnos-sin-plan-o-por-vencer'` → `<AlumnosSeguimientoPage />` dentro del mapa de `destinations`, junto a `mis-alumnos`.

### Decisión 5 — Visibilidad por rol (la autorización la valida el backend)

| Opción | Tradeoff | Decisión |
|---|---|---|
| Mostrar la pantalla y el enlace a toda sesión con rol Profesor | Coherente con la navegación, que ya filtra por rol; el backend autoriza cada consulta | **Elegida** |
| Gate en la página con `useCan('plan:consultar')` | Duplica en el frontend una autorización que el backend ya valida y puede dejar la query deshabilitada detrás de un gate eliminado | Descartada |
| Filtro de permiso en `getVisibleDestinations` para este destino | Acopla la navegación a permisos que el backend ya decide; el rol Profesor alcanza para mostrar el enlace | Descartada |

La visibilidad es solo de interfaz. El backend valida `plan:consultar` en cada operación; si la sesión no está autorizada, la consulta responde 401/403 y la pantalla muestra el estado de acceso denegado con «Reintentar». El hook se monta siempre (sin `enabled` atado a un permiso), así que no queda una query deshabilitada detrás de un gate eliminado. `Destination.permission` y el filtro de `getVisibleDestinations` se conservan para el destino `/entrenar` del rol Alumno.

### Decisión 6 — Sin tests unitarios: verificación manual

El equipo declara no mantener tests unitarios frontend para este cambio (spec). Checklist manual: lista con alumnos; estado/fecha correctos; `sin_plan` sin fecha y Badge destructive; `por_terminar` con fecha y Badge secondary; vacío; carga; error 401/403 vs 500/red con Reintentar; selector default 7, texto editable sin consultas intermedias, recarga al confirmar con Enter o al salir del campo dentro de 1–365 y rechazo de valores fuera de rango (restaura el valor aplicado) sin consulta; sin acciones editar/eliminar; responsive escritorio (prioridad Profesor). Comandos: `yarn typecheck && yarn lint`.

> **Riesgo de coherencia:** el repo ya contiene tests (`MisAlumnosPage.test.tsx`, `planes.service.test.ts`, etc.), lo que contradice el supuesto del proposal y el baseline de AGENTS.md §8.1. Ver §7.

## Flujo de datos

```
AlumnosSeguimientoPage --useAlumnosSeguimiento(dias)--> planesService.getSeguimiento --> lib/api.ts --> GET /api/planes/seguimiento?dias=N
```

## File Changes

| File | Action | Description |
|---|---|---|
| `src/features/planes/types.ts` | Modify | Agregar `SeguimientoEstado`, `SeguimientoAlumno`, `SeguimientoResponse` |
| `src/features/planes/api/planes.service.ts` | Modify | Agregar `getSeguimiento(dias, signal?)` |
| `src/features/planes/hooks/useAlumnosSeguimiento.ts` | Create | Hook `useQuery` de seguimiento |
| `src/features/planes/index.ts` | Modify | Exportar `useAlumnosSeguimiento` (API pública de la feature) |
| `src/features/alumnos/pages/AlumnosSeguimientoPage.tsx` | Create | Pantalla con selector N, tabla, estados |
| `src/App.tsx` | Modify | Mapear la ruta a `AlumnosSeguimientoPage` |

**Dependencia entre features:** la página (`alumnos`) importa el hook vía el barrel público de `planes` (`import { useAlumnosSeguimiento } from '../../planes'`), no un import profundo (estructura §6). Justificado: la pantalla es del dominio "alumnos" del Profesor, pero el endpoint pertenece a la capacidad `planes`.

## Interfaces / Contratos

Ver tipos en Decisión 1. No se introducen interfaces nuevas fuera de esos tipos.

## Estrategia de pruebas

Manual (ver Decisión 6). Sin archivos `.test.*` nuevos para este cambio.

## Threat Matrix

N/A — no hay routing de shell, comandos, subprocesos, automatización VCS/PR, clasificación de ejecutables ni integración de procesos. Es una ruta SPA de solo lectura; la autorización queda en el backend.

## Migración / Rollout

No requiere migración. Rollback: revertir el mapeo en `App.tsx` (vuelve a `PlaceholderPage`) y los exports de `planes/index.ts`; los archivos nuevos se eliminan sin efecto colateral.

## Decisiones cerradas

- **Nombrado**: se usan `useAlumnosSeguimiento` y `AlumnosSeguimientoPage`. Los nombres del proposal quedan superados por este design.
- **Alcance del permiso**: la pantalla y el enlace son visibles para el rol Profesor; no se agrega un gate `useCan` en la página ni un filtro de permiso para este destino en `navigation.ts`. La autorización de `plan:consultar` la valida el backend en cada consulta y, si falla, se muestra el estado de error de acceso.
- **Tests**: no se agregan tests unitarios de frontend en este cambio, por decisión explícita del equipo (confirmada por el usuario). La verificación es manual con el checklist de la Decisión 6. Se reconoce la tensión con AGENTS.md §10; la decisión del equipo prevalece.
- **Formato de `fechaFin`**: `YYYY-MM-DD` según el contrato backend. Se formatea por split de string; si alguna vez llegara un timestamp, se recorta a los 10 primeros caracteres.
- **Horizonte máximo**: 365 días, coordinado con la PR #28 del backend. El input declara `max={365}` y `handleDiasChange` rechaza valores superiores; el backend conserva la validación autoritativa.
