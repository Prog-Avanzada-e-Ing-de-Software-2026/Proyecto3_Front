# Design

## Context

`EvolucionSection` recibe de `useEvolucion` la fecha real de cada mejor serie y, en las series agrupadas, su `intervalo` opcional. El gráfico usa ambos datos en su tooltip. La lista y el récord histórico comparten `MejoresSeriesTable`.

## Goals / Non-Goals

La celda de fecha debe permitir leer primero la marca y después su intervalo. El alcance se limita a la presentación en lista de la consulta de evolución de `/seguimiento` y de la ficha del Alumno asignado.

## Decisions

- Pasar el agrupamiento activo desde `EvolucionSection` a `MejoresSeriesTable`. En la celda «Fecha», conservar el texto principal y agregar debajo el rótulo de semana o mes más las fechas inclusivas cuando existan. Por ejemplo, «2 nov 2026» y debajo «Semana · 02/11/2026 al 08/11/2026». El parámetro será opcional para el uso desde Récord.
- Reutilizar `formatDiaCalendarioArgentina` para mostrar las fechas del intervalo efectivo recibido de `GET /api/seguimiento/evolucion/:alumnoId/:ejercicioId`, incluso si empieza o termina dentro de la semana o el mes. Deducir el período a partir de la fecha de la serie podría incluir días que el Alumno o Profesor excluyó con su filtro.
- Mantener el texto secundario visible y en la misma celda semántica. Una columna adicional ocuparía más ancho en móvil. Un tooltip obligaría a una interacción para leer el dato. Mantener `useEvolucion`, el service y el gráfico como están.

## Risks / Trade-offs

- El rango puede cruzar un mes o un año. Mostrar las dos fechas completas y permitir que el texto se ajuste en pantallas angostas.
- La respuesta permite que falte el intervalo. En ese caso, o en una consulta sin agrupamiento, la celda presenta la fecha de la mejor serie.

## Verificación

Escribir primero pruebas de `MejoresSeriesTable` para semana, mes y ausencia de intervalo, y una prueba de integración que cambie el agrupamiento desde el selector. Revisar en navegador móvil y escritorio la jerarquía de la fecha, un intervalo recortado y la misma fila en el gráfico.
