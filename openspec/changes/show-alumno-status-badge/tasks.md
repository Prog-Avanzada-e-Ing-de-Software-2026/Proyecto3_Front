# Tasks

## 1. Badge de estado

- [x] 1.1 Mostrar en cada card de `AlumnoRows` el badge `Activo` o `Inactivo` según `alumno.activo`; verificar el listado con alumnos activos e inactivos.
- [x] 1.2 Actualizar las pruebas de `MisAlumnosPage` para comprobar ambos badges y la ausencia del estado contrario; ejecutar `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test` y `yarn build`.

## 2. Verificación

- [x] 2.1 Validar con `openspec validate show-alumno-status-badge --strict` y revisar el diff completo.

## Workflow follow-up

- Commit sugerido: `feat(alumnos): show status badge on assigned student cards` con `Refs: openspec/changes/show-alumno-status-badge`.
- No hacer push, abrir PR ni archivar sin autorización explícita.
