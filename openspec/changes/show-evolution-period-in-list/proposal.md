# Proposal

## Why

Cuando la evolución se agrupa por semana o por mes, la lista muestra la fecha de la mejor serie. Para saber qué parte del calendario representa esa fila, hoy hay que cambiar al gráfico y consultar el punto.

## What Changes

- Mostrar debajo de la fecha de cada serie agrupada el intervalo inclusivo que representa. Diferenciar semana y mes en el texto y conservar la fecha de la mejor serie como dato principal (HU 13, RN-40 y RN-42).
- Conservar la presentación de la fecha en las consultas sin agrupamiento y cuando el resultado no informa un intervalo.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `seguimiento`. La lista de evolución incorpora el intervalo de la serie agrupada que ya se puede consultar en el gráfico.

## Impact

Aplica al seguimiento del Alumno y al de sus alumnos asignados desde la vista del Profesor. El dato proviene de `GET /api/seguimiento/evolucion/:alumnoId/:ejercicioId`, que ya entrega `intervalo` en las series agrupadas. Cuando la respuesta trae una serie sin ese dato, se muestra su fecha.

El delta extiende el requisito «Consultar evolución por ejercicio» del cambio completo `add-seguimiento-alumno`, pendiente de consolidación en la especificación principal.

## Fuera de alcance

Selección de las mejores series, cálculo de los intervalos, gráfico, asistencias, récord histórico y contratos de API.
