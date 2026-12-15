# Tasks

## 1. Período en la lista de evolución

- [x] 1.1 Escribir primero las pruebas de «Consultar evolución por ejercicio» para mostrar la fecha principal y el intervalo secundario en las filas semanales y mensuales. Implementar el formato en la celda existente y cubrir serie sin intervalo, consulta sin agrupamiento, intervalo recortado y cambio de año.
- [x] 1.2 Pasar el agrupamiento activo a la tabla de evolución y verificar por integración que «Semana» y «Mes» muestran el rótulo correcto y «Sin agrupar» muestra la fecha. Verificar que Récord mantiene su presentación y que el gráfico presenta el mismo intervalo.

## 2. Verificación integrada

- [x] 2.1 Revisar la lista agrupada en móvil y escritorio para el requisito «Consultar evolución por ejercicio». Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate show-evolution-period-in-list --strict`.

## Workflow follow-up

- Consolidar `add-seguimiento-alumno` antes de archivar el delta.
