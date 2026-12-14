# Design: show-alumno-status-badge

## Contexto

`AlumnoRows` renderiza las cards del listado «Mis alumnos». Hoy solo agrega un `Badge` outline cuando `alumno.activo` es falso; los activos no tienen marca. El contrato `AlumnoAsignado` expone únicamente el booleano `activo`, sin otros estados.

## Decisión

- Renderizar siempre un `Badge` junto al nombre: variante `default` (acento lima) con texto `Activo` cuando `activo` es verdadero, y variante `outline` con texto `Inactivo` cuando es falso.
- No modificar la estructura de la card, el botón «Ver ficha», las observaciones ni el filtro de inactivos.

## Alternativas descartadas

- **Agregar un campo de estado al contrato:** el backend solo expone `activo: boolean`; inventar estados adicionales ampliaría alcance sin dato real.
- **Reutilizar la tabla de nómina:** «Mis alumnos» tiene cards propias y el pedido aplica a esas cards.

## Archivos afectados

- `src/features/alumnos/components/AlumnoRows.tsx`
- `src/features/alumnos/pages/MisAlumnosPage.test.tsx`

## Riesgos

- **Cambio visual en cards activas:** todas las cards ganan un badge; no afecta interacción ni accesibilidad porque el badge es texto visible junto al nombre.
- **Pruebas existentes:** la prueba de inactivos sigue encontrando `Inactivo` y se agrega verificación de `Activo` y de ausencia del estado contrario.

## Estrategia de pruebas

Se ejecuta `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test` y `yarn build`; la prueba de `MisAlumnosPage` verifica los badges en listados activos e inactivos.
