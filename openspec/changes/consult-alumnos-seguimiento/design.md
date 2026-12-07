# Design: Consulta de alumnos sin plan o por vencer (HU 5 · RN-40)

## Enfoque técnico

Pantalla de solo consulta para Profesor que consume `GET /api/planes/seguimiento?dias=N` y lista alumnos con estado `sin_plan` o `por_terminar`. Sigue el flujo `Page → Hook → planesService → lib/api`. La autorización real la valida el backend; el frontend solo oculta.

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
| `enabled: dias >= 1` | Defensivo innecesario: el selector garantiza `dias ≥ 1` | Descartada |
| `keepPreviousData` | No hay paginación | Descartada |

`queryFn: ({ signal }) => planesService.getSeguimiento(dias, signal)`. El cambio de `dias` en la clave dispara el refetch automáticamente (no hace falta `refetch` manual).

### Decisión 3 — Página `AlumnosSeguimientoPage`

| Opción | Tradeoff | Decisión |
|---|---|---|
| `useState<number>(7)` + `<Input type="number" min={1} step={1}>` controlado; `onChange` solo confirma enteros `≥ 1` | Selector siempre válido; el query nunca corre con `dias` inválido | **Elegida** |
| Estado como `string` y parseo al consultar | Duplica validación; deja pasar valores inválidos | Descartada |

- Columnas `Table`: `['Alumno','Estado','Fecha de fin']`; fila `id: alumno.id`, celdas `[alumno.nombre, <Badge/>, fecha]`.
- Badge: `sin_plan` → `destructive` + texto «Sin plan»; `por_terminar` → `secondary` + «Por terminar».
- Fecha: `fechaFin` (día `YYYY-MM-DD`) → `dd/MM/yyyy` por split de string (sin `new Date`, evita el corrimiento de zona — ver `rango-fechas.schema.ts`); `null` → «—».
- Carga: `<output>Cargando alumnos…</output>` (patrón `MisAlumnosPage`).
- Error: `<Alert variant="destructive">` + `Reintentar` (`refetch`); 401/403 (`error instanceof ApiError && (status===401||403)`) → mensaje de acceso/sesión; resto → mensaje genérico.
- Vacío: `<EmptyState title="Sin alumnos en seguimiento" />` cuando `items` vacío (no el prop `empty` del `Table`).

### Decisión 4 — Ruta en `App.tsx`

La ruta **no está montada**: hoy cae en `PlaceholderPage`. `navigation.ts` ya declara el destino de Profesor (correcto). Se agrega el caso `path === '/alumnos-sin-plan-o-por-vencer'` → `<AlumnosSeguimientoPage />` dentro del mapa de `destinations`, junto a `mis-alumnos`.

### Decisión 5 — Visibilidad por permiso `plan:consultar` (solo UI)

| Opción | Tradeoff | Decisión |
|---|---|---|
| Gate en la página con `useCan('plan:consultar')`; si es `false`, no renderizar datos | Mínimo alcance; `useCan` ya existe | **Elegida** |
| Confiar solo en `navigation.ts` (supuesto del proposal) | `navigation.ts` filtra **solo por rol**, no por permiso: un Profesor sin `plan:consultar` vería el enlace | Descartada (incorrecta hoy) |
| Filtro de permiso en `getVisibleDestinations` | Oculta también el enlace; el spec lo exige | **Elegida** |

`useCan` devuelve `false` mientras carga (no habilita acciones antes de confirmar sesión). El backend valida en cada operación.

### Decisión 6 — Sin tests unitarios: verificación manual

El equipo declara no mantener tests unitarios frontend para este cambio (spec). Checklist manual: lista con alumnos; estado/fecha correctos; `sin_plan` sin fecha y Badge destructive; `por_terminar` con fecha y Badge secondary; vacío; carga; error 401/403 vs 500/red con Reintentar; selector default 7 y recarga; sin acciones editar/eliminar; responsive escritorio (prioridad Profesor). Comandos: `yarn typecheck && yarn lint`.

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
- **Alcance del permiso**: se oculta también el enlace en `navigation.ts` filtrando por `plan:consultar` en `getVisibleDestinations`, además del gate en la página. El spec exige que el enlace no se muestre sin el permiso.
- **Tests**: no se agregan tests unitarios de frontend en este cambio, por decisión explícita del equipo (confirmada por el usuario). La verificación es manual con el checklist de la Decisión 6. Se reconoce la tensión con AGENTS.md §10; la decisión del equipo prevalece.
- **Formato de `fechaFin`**: `YYYY-MM-DD` según el contrato backend. Se formatea por split de string; si alguna vez llegara un timestamp, se recorta a los 10 primeros caracteres.
