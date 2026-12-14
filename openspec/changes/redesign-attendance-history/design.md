# Design: redesign-attendance-history

## Context

See `proposal.md` — Why. `AsistenciasSection` hoy compone `PeriodoForm`, `ListaGrafico` con una `Table` de intervalos, una lista de fechas con `divide-y` y un `details` con un `summary` simple. `Asistencias` expone `fechas: string[]` y `agrupacion?: { desde, hasta, cantidad }[]`; `PeriodoSeguimiento` guarda el rango aplicado y el agrupamiento. `formatDiaCalendarioArgentina` ya formatea días ISO sin conversión horaria y `formatFechaArgentina` formatea instantes con zona argentina. El gráfico ya usa `DataChart` con contenedor `surface`.

## Goals / Non-Goals

**Goals:**

- Separar presentación, formato y composición en componentes pequeños de la feature.
- Reutilizar el mismo registro individual en el modo Sin agrupar y en el detalle desplegable.
- Mantener el gráfico y su contrato sin cambios.

**Non-Goals:**

- Cambiar hooks, services, tipos de contrato o claves de consulta.
- Alterar `ListaGrafico`, `DataChart`, `PeriodoForm` o `RangoFechasForm` de forma global.
- Agregar tests automatizados nuevos.

## Decisions

### 1. Tres componentes presentacionales + un helper de formato

- `AsistenciasResumen`: período aplicado y total.
- `AsistenciasList`: registro individual; recibe `fechas` y no conoce la API.
- `AsistenciasAgrupadasList`: filas de semana o mes; recibe `agrupamiento` e `intervalos`.
- `asistencias-format.ts`: formateo local de fechas individuales y de mes calendario.

**Por qué:** cada responsabilidad queda aislada y el registro individual se reutiliza sin duplicar markup. **Alternativa descartada:** un único componente con ramas de presentación, que crece y mezcla formatos con composición.

### 2. Descripción del registro y contador

`AsistenciasResumen` recibe `periodo` y `total`; usa `data.fechas.length` desde la sección, sin contar días distintos. El encabezado se renderiza dentro de `isSuccess`, por lo que no muestra datos viejos durante carga o error.

- **Por qué:** el total refleja entrenamientos, no días; el período aplicado es el del estado `periodo`, que solo cambia al aplicar el rango o el agrupamiento.
- **Alternativa descartada:** calcular el total desde `agrupacion`, lo que fallaría en Sin agrupar y podría desincronizarse.

### 3. Contenedor único para el registro individual

`AsistenciasList` devuelve solo el `ul` con `divide-y`; la sección lo envuelve con borde y superficie. El mismo componente se renderiza dentro del `details`.

- **Por qué:** evita bordes dobles en el detalle y mantiene un único contenedor en el modo Sin agrupar.
- **Alternativa descartada:** incluir el borde dentro de `AsistenciasList` y neutralizarlo con clases en el detalle; agrega variantes innecesarias.

### 4. Fechas y fichas de calendario

Para instantes ISO se usa `Intl.DateTimeFormat('es-AR', { weekday, day, month, year, timeZone: 'America/Argentina/Buenos_Aires' })`; para días ISO `YYYY-MM-DD` se usa un formateador con `timeZone: 'UTC'` para preservar el día literal. La ficha usa `formatToParts` para día y mes abreviado, y se marca `aria-hidden` porque la fecha completa ya se anuncia.

- **Por qué:** evita corrimientos de medianoche y cumple el contrato que admite ambos formatos.
- **Alternativa descartada:** `slice` sobre el ISO o formatear siempre en UTC; pierde la zona argentina para instantes.

### 5. Semanas y meses

- Semana: `CalendarRange` y la etiqueta literal `Semana del ${formatDiaCalendarioArgentina(desde)} al ${formatDiaCalendarioArgentina(hasta)}`.
- Mes: ficha con `Calendar` y mes abreviado; título `${mesLargo} de ${año}` y rango secundario `dd/mm/aaaa – dd/mm/aaaa`.
- Cantidades: color lima si `> 0`, `text-muted` si `0`; singular/plural.

**Por qué:** usa exactamente los intervalos de la API y respeta semanas parciales, años cruzados y ceros. **Alternativa descartada:** reconstruir semanas o numerarlas, lo que inventaría datos.

### 6. Gráfico y detalle

`ListaGrafico` y `DataChart` se conservan sin cambios. El `details` usa `<summary>` nativo con `CalendarDays`, el texto con el total y `ChevronDown` con `group-open:rotate-180`; dentro se reutiliza `AsistenciasList`. El detalle solo se renderiza con agrupamiento y `data.fechas.length > 0`.

- **Por qué:** mantiene la alternancia, la carga diferida y el comportamiento de teclado existentes.
- **Alternativa descartada:** un botón propio para el detalle; duplicaría la interacción y perdería la semántica nativa.

### 7. Filtros

La sección envuelve `PeriodoForm` en un contenedor `rounded-xl border border-line bg-surface p-3 sm:p-4`. No se modifica `PeriodoForm` porque también lo usa Evolución.

- **Por qué:** el ajuste visual queda acotado al consumidor Asistencias.
- **Alternativa descartada:** agregar el contenedor dentro de `PeriodoForm`; afectaría Evolución sin necesidad.

## Rutas, componentes y hooks afectados

- `src/features/seguimiento/components/AsistenciasSection.tsx`: composición y estados.
- Nuevos: `AsistenciasResumen.tsx`, `AsistenciasList.tsx`, `AsistenciasAgrupadasList.tsx`, `asistencias-format.ts`.
- `PeriodoForm`, `ListaGrafico`, `DataChart`, `SeguimientoAlumno`, hooks, service y `types.ts`: sin cambios.
- **Contratos, permisos y API:** sin cambios.

## Riesgos / Trade-offs

- **[Doble borde en el detalle]** → El registro individual no incluye borde; el contenedor lo aporta la sección o el `details`.
- **[Corrimiento de fecha]** → Se distinguen instantes y días ISO y se formatean en la zona correcta.
- **[Claves duplicadas con fechas repetidas]** → Se usa `fecha` + índice de ocurrencia.
- **[Cambio de gráfico por error]** → No se toca `ListaGrafico` ni `DataChart`; la suite existente de tooltips sigue cubriendo el comportamiento.
- **[Textos largos en 320 px]** → `min-w-0`, flexibilidad y sin `truncate`; la cantidad queda `shrink-0`.
- **[Detalle vacío]** → Solo se renderiza con fechas; los intervalos cero permanecen en la lista agrupada.

## Estrategia de pruebas

- Automatizada: `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn build` y `yarn test` (sin tests nuevos).
- Manual: los 18 casos de Sistema del documento de alcance, con foco en fechas cercanas a medianoche, semanas parciales, ceros, detalle por teclado y 320/390/1440 px.

## Open Questions

Ninguna: el diseño y los textos están aprobados.
