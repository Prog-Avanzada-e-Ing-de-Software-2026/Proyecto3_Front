# Spec Delta

## ADDED Requirements

### Requirement: Badge de estado en las cards de Mis alumnos

Cada card de alumno del listado «Mis alumnos» SHALL mostrar un badge visible con su estado. Un alumno con `activo: true` MUST mostrar el badge `Activo`; un alumno con `activo: false` MUST mostrar el badge `Inactivo`. Trazabilidad: HU 1, RN-10 y RN-35.

#### Scenario: Alumnos activos

- **GIVEN** un profesor con alumnos activos asignados
- **WHEN** abre «Mis alumnos»
- **THEN** cada card de alumno activo muestra el badge `Activo`

#### Scenario: Alumnos inactivos visibles

- **GIVEN** un profesor con «Mostrar inactivos» activado y un alumno inactivo o dado de baja
- **WHEN** se muestra el listado
- **THEN** la card de ese alumno muestra el badge `Inactivo`

#### Scenario: Listado con ambos estados

- **GIVEN** un listado con un alumno activo y otro inactivo
- **WHEN** se muestran las cards
- **THEN** cada una indica su propio estado sin reemplazar el nombre ni el acceso a la ficha
