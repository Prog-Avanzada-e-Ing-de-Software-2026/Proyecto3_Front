# Confirmar la búsqueda por nombre de Profesores

## MODIFIED Requirements

### Requirement: Consultar la nómina

La pantalla SHALL requerir el rol Administrador para el enlace y el acceso directo. La pantalla SHALL mostrar nombre, DNI, teléfono, nacimiento, email, cantidad de alumnos activos asignados, estado y acciones aplicables. El nombre SHALL aplicarse únicamente al pulsar Enter en el campo de búsqueda (HU 30, RN-27 y RN-32).

#### Scenario: Acceso exclusivo de Administrador

- **GIVEN** una sesión de Profesor o Alumno
- **WHEN** intenta acceder directamente a la nómina
- **THEN** vuelve a Inicio sin consultar la nómina.

#### Scenario: Filtrar y paginar

- **GIVEN** un Administrador autorizado que abre la nómina
- **WHEN** combina el nombre confirmado con Enter con el filtro de estado o cambia el tamaño inicial de diez filas
- **THEN** la nómina consulta los filtros y vuelve a la primera página conservando el nuevo tamaño.

#### Scenario: Carga, error y ausencia de resultados

- **GIVEN** una consulta de nómina
- **WHEN** está pendiente, falla o no devuelve coincidencias
- **THEN** la pantalla distingue estos estados y ofrece reintento ante errores recuperables.

#### Scenario: Editar el nombre y luego confirmar

- **GIVEN** la nómina en una página posterior con un filtro de estado
- **WHEN** el Administrador edita el nombre
- **THEN** se conservan los resultados y la página hasta pulsar Enter.
- **AND** al pulsarlo se aplica el nombre recortado, se vuelve a la primera página y se conservan el estado y el tamaño. Confirmar vacío quita el filtro de nombre.
