# Tasks

## 1. Variante botón con diálogo de observaciones

- [x] 1.1 Extraer el contenido del diálogo compartido de observaciones y agregar a `AlumnoObservaciones` la variante `button-dialog` con botón «Ver observación» visible solo con texto no vacío que abra el diálogo con el texto completo; verificar con tests de interacción en `AlumnoObservaciones.test.tsx` sin regresión de `inline` y `dialog`.
- [x] 1.2 Exponer `aria-haspopup="dialog"` y el nombre accesible del diálogo `Observaciones de <alumno>`; verificar apertura y cierre con tests de accesibilidad en `AlumnoObservaciones.test.tsx`.

## 2. Cards de Mis alumnos

- [x] 2.1 Usar la variante `button-dialog` en `AlumnoRows` junto al nombre y el badge, sin texto de observación en el flujo de la card; verificar con tests de `MisAlumnosPage` para alumno con observación, apertura del diálogo y alumno sin observación.
- [x] 2.2 Ejecutar `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test` y `yarn build` y confirmar que la suite completa queda en verde sin warnings nuevos.

## Workflow follow-up

- Archivar el cambio con `openspec archive toggle-mis-alumnos-observaciones` tras la aprobación e implementación.
