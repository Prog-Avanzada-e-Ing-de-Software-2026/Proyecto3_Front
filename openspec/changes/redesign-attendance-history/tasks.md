# Tasks

## 1. Formato y componentes de registro

- [x] 1.1 Crear `asistencias-format.ts` con el formateo de instantes argentinos, días ISO de calendario y mes/año calendario; verificar con `yarn typecheck` y comparar el resultado para una fecha cercana a medianoche y un día ISO.
- [x] 1.2 Crear `AsistenciasResumen.tsx` con período aplicado y total singular/plural; verificar que muestra 0 y 1 con las etiquetas correctas.
- [x] 1.3 Crear `AsistenciasList.tsx` con una fila por fecha, ficha mes/día, fecha completa, `<time>` y clave por fecha más índice; verificar que no hay controles interactivos ni deduplicación.
- [x] 1.4 Crear `AsistenciasAgrupadasList.tsx` con filas de semana y mes, iconos, etiquetas y cantidades; verificar semanas parciales, meses parciales y cantidades cero.

## 2. Composición de Asistencias

- [x] 2.1 Envolver `PeriodoForm` en una superficie local de Asistencias y mantener el encabezado de la sección; verificar que Evolución no cambia.
- [x] 2.2 Integrar `AsistenciasResumen`, el registro individual y el registro agrupado en `AsistenciasSection`; verificar que el estado vacío y el encabezado con total cero siguen visibles.
- [x] 2.3 Mantener `ListaGrafico`, el gráfico de barras, las etiquetas abreviadas y los tooltips existentes; verificar que el selector Lista/Gráfico solo aparece con agrupamiento.
- [x] 2.4 Reemplazar el `details` por el summary con `CalendarDays`, `Ver fechas de asistencia (N)` y chevron de estado, reutilizando `AsistenciasList`; verificar que no se muestra vacío y que funciona con teclado.

## 3. Verificación de integración

- [x] 3.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn build` y `yarn test`; registrar cada resultado real.
- [ ] 3.2 Ejecutar la checklist de Sistema manual de Asistencias (18 casos) en escritorio y móvil; registrar qué se ejecutó y qué quedó pendiente.
- [x] 3.3 Validar con `openspec validate redesign-attendance-history --strict` y revisar el diff completo.

## Workflow follow-up

- Commit sugerido: `style(seguimiento): redesign attendance history` con `Refs: openspec/changes/redesign-attendance-history`.
- No hacer push, abrir PR ni archivar sin autorización explícita.
