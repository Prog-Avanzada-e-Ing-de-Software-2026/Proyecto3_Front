# Confirmar la búsqueda por nombre de Alumnos y Profesores activos

## MODIFIED Requirements

### Requirement: Filtros y paginación de la nómina

La nómina SHALL permitir buscar por nombre y combinar la búsqueda con filtros de estado y presencia de Profesor. El nombre SHALL aplicarse únicamente al pulsar Enter en su campo. La nómina SHALL mostrar diez filas por página por defecto y permitir cambiar el tamaño. Confirmar una búsqueda, cambiar un filtro o cambiar el tamaño SHALL volver a la primera página (HU 25).

#### Scenario: Filtros combinados

- **GIVEN** un Administrador autorizado con la nómina abierta
- **WHEN** combina una parte del nombre confirmada con Enter con el estado «de baja» y «con Profesor»
- **THEN** la nómina muestra solo los Alumnos que cumplen las tres condiciones.

#### Scenario: Paginación y tamaño de página

- **GIVEN** una nómina con más coincidencias que una página
- **WHEN** el Administrador cambia de página o elige otro tamaño de página
- **THEN** la nómina consulta y muestra la página y el tamaño elegidos, y el tamaño nuevo se aplica desde la primera página.

#### Scenario: Filtros sin coincidencias

- **GIVEN** una combinación de filtros sin resultados
- **WHEN** la consulta responde con una página vacía
- **THEN** la nómina informa que no hay Alumnos para los filtros aplicados y permite limpiarlos.

#### Scenario: Confirmar o quitar el nombre de la nómina

- **GIVEN** la nómina en una página posterior a la primera
- **WHEN** el Administrador escribe o borra texto en «Buscar por nombre»
- **THEN** se conservan el nombre aplicado, los resultados y la página hasta pulsar Enter.
- **AND** Enter aplica el texto recortado, quita el filtro de nombre si está vacío y muestra la primera página conservando los filtros y el tamaño.

## ADDED Requirements

### Requirement: Confirmar por teclado la búsqueda de Profesor activo

En «Nuevo alumno», «Asignar profesor» y «Reasignar profesor» el nombre SHALL aplicarse al pulsar Enter en el buscador de Profesor activo. La búsqueda SHALL comenzar en la primera página y conservar el Profesor seleccionado y el estado de la operación externa. Confirmar el campo vacío SHALL quitar el filtro de nombre (HU 16, HU 23 y RN-26).

#### Scenario: Buscar dentro de alta o asignación

- **GIVEN** el alta de un Alumno o el diálogo de asignación o reasignación con datos ingresados
- **WHEN** el Administrador escribe un nombre y pulsa Enter en el buscador
- **THEN** escribir conserva los resultados y Enter actualiza la lista paginada de Profesores activos sin registrar el Alumno ni confirmar la asignación.
- **AND** la lista conserva el Profesor elegido y los datos ingresados.

#### Scenario: Limpiar la búsqueda o recibir una respuesta vacía

- **GIVEN** un filtro de nombre aplicado en el selector de Profesor
- **WHEN** el Administrador confirma con Enter un nombre sin coincidencias o deja el campo vacío y confirma
- **THEN** se informa que no hay coincidencias en el primer caso y se muestran Profesores activos sin filtro de nombre desde la primera página en el segundo.
