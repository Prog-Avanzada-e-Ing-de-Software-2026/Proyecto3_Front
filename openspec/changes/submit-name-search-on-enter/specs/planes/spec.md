# Confirmar la búsqueda por nombre en Mis alumnos

## MODIFIED Requirements

### Requirement: Elegir un alumno asignado

El sistema SHALL mostrar al profesor autenticado su listado de alumnos asignados, paginado y con búsqueda por nombre confirmada con Enter. Por defecto SHALL listar solo los activos. «Mostrar inactivos» SHALL incluir a los inactivos y dados de baja, con la marca «Inactivo» y una ficha de solo lectura sin alta de plan. La lista MUST excluir a los alumnos de otro profesor (HU 1, RN-10 y RN-35).

#### Scenario: Listado con alumnos asignados

- **GIVEN** un profesor con alumnos activos asignados
- **WHEN** abre «Mis alumnos»
- **THEN** ve cada alumno con su nombre y una acción para crearle un plan.

#### Scenario: Inactivos ocultos por defecto

- **GIVEN** un profesor con un alumno inactivo o dado de baja asignado
- **WHEN** abre «Mis alumnos» sin activar el control
- **THEN** el alumno inactivo no aparece en el listado.

#### Scenario: Mostrar inactivos

- **GIVEN** un profesor con un alumno inactivo o dado de baja asignado
- **WHEN** activa «Mostrar inactivos»
- **THEN** el alumno aparece con la marca «Inactivo».
- **AND** su ficha no ofrece el alta de un plan.

#### Scenario: Búsqueda sin coincidencias

- **GIVEN** que el profesor está en «Mis alumnos»
- **WHEN** confirma con Enter un nombre que no corresponde a ninguno de sus alumnos
- **THEN** la pantalla informa que no hay resultados y conserva la búsqueda para corregirla.

#### Scenario: Carga y error del listado

- **GIVEN** que el profesor abre «Mis alumnos»
- **WHEN** la consulta está pendiente o falla
- **THEN** la pantalla muestra un estado de carga y, si falla, un mensaje de error con la opción de volver a intentar.
- **AND** no muestra una lista vacía como si no hubiera alumnos.

#### Scenario: Confirmar nombre sin alterar otros filtros

- **GIVEN** «Mis alumnos» con «Mostrar inactivos» habilitado y una página posterior a la primera
- **WHEN** el profesor edita el nombre y luego pulsa Enter en el campo
- **THEN** antes de pulsarlo se conservan el resultado y la página. Al pulsarlo se aplica el nombre recortado y se vuelve a la primera página conservando el tamaño y «Mostrar inactivos».
- **AND** confirmar el campo vacío quita el filtro de nombre.
