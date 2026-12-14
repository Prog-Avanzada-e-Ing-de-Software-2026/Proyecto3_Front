# Spec Delta

## ADDED Requirements

### Requirement: Mostrar los planes del alumno en su ficha

La aplicación SHALL mostrar, dentro de la ficha del alumno en «Mis alumnos», el historial de planes que el backend devuelve para ese alumno, con una tarjeta por plan que incluya número, objetivo, período, cantidad de semanas, cantidad de días y situación. El historial SHALL estar paginado y MUST informar los estados de carga, vacío y error. Trazabilidad: HU 4.

#### Scenario: Historial con planes

- **GIVEN** un profesor con un alumno asignado que tiene planes
- **WHEN** abre la ficha del alumno
- **THEN** ve una tarjeta por plan con «Plan #N · Objetivo», el período, las semanas, los días y la situación
- **AND** cada tarjeta ofrece «Ver plan»

#### Scenario: Historial vacío

- **GIVEN** un alumno sin planes
- **WHEN** el profesor abre su ficha
- **THEN** la sección informa que el alumno todavía no tiene planes
- **AND** ofrece «Registrar plan»

#### Scenario: Carga y error

- **GIVEN** que el historial está pendiente o falla
- **WHEN** se abre la ficha
- **THEN** muestra un estado de carga y, si falla, un mensaje con la opción de reintentar
- **AND** no presenta una lista vacía como si no hubiera planes

#### Scenario: Paginación

- **GIVEN** un alumno con más planes que el límite de la página
- **WHEN** el profesor navega a la página siguiente
- **THEN** los planes cambian sin repetir filas y se conserva el orden del backend

### Requirement: Consultar el detalle de un plan en la ficha

La aplicación SHALL mostrar el detalle del plan dentro de la ficha del alumno al elegir «Ver plan», con objetivo, alumno, período, fecha de registro, comentario, bloques de movilidad y core, días con ejercicios y prescripciones semanales. Si el plan no existe o no es visible, MUST informar el error y ofrecer volver al historial. Trazabilidad: HU 3 y HU 4.

#### Scenario: Detalle de un plan

- **GIVEN** un plan visible para la sesión
- **WHEN** el profesor elige «Ver plan»
- **THEN** ve el detalle con la estructura ordenada por día, ejercicio y semana
- **AND** puede volver al historial de la ficha

#### Scenario: Fecha de registro

- **GIVEN** un plan con fecha de registro
- **WHEN** se consulta el detalle
- **THEN** la pantalla muestra la fecha y hora en que se registró el plan

#### Scenario: Plan no disponible

- **GIVEN** un plan inexistente o ajeno
- **WHEN** el profesor elige «Ver plan»
- **THEN** la pantalla informa que el plan no está disponible y ofrece volver al historial

### Requirement: Registrar un plan desde la ficha

La aplicación SHALL ofrecer «Registrar plan» en la ficha del alumno y abrir el constructor dentro de la misma ficha, sin una ruta separada. Trazabilidad: HU 1.

#### Scenario: Acción de alta

- **GIVEN** un profesor en la ficha de un alumno asignado
- **WHEN** elige «Registrar plan»
- **THEN** se muestra el constructor con el alumno preseleccionado
- **AND** puede cancelar y volver al historial de la ficha

### Requirement: Respetar el acceso por rol

La aplicación SHALL mostrar la ficha del alumno y sus acciones solo a una sesión con rol Profesor; la autorización real sigue en el backend. Trazabilidad: HU 4.

#### Scenario: Sin rol de profesor

- **GIVEN** una sesión que no es de profesor
- **WHEN** intenta acceder a la ficha de un alumno
- **THEN** la aplicación no muestra el historial de planes
