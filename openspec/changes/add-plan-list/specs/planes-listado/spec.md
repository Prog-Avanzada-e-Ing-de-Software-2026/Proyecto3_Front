# Spec Delta

## ADDED Requirements

### Requirement: Listar los planes del profesor

La aplicación SHALL mostrar en `/planes` los planes que el backend devuelve para la sesión, con una tarjeta por plan que incluya número, objetivo, alumno, período, cantidad de semanas y cantidad de días. El listado SHALL estar paginado y MUST informar los estados de carga, vacío y error. Trazabilidad: HU 4.

#### Scenario: Listado con planes

- **GIVEN** un profesor con planes registrados
- **WHEN** abre «Planes»
- **THEN** ve una tarjeta por plan con «Plan #N · Objetivo», el alumno, el período, las semanas y los días
- **AND** cada tarjeta ofrece «Ver plan» y «Copiar»

#### Scenario: Listado vacío

- **GIVEN** un profesor sin planes
- **WHEN** abre «Planes»
- **THEN** la pantalla informa que no hay planes y ofrece crear uno

#### Scenario: Carga y error

- **GIVEN** que el listado está pendiente o falla
- **WHEN** la pantalla se monta
- **THEN** muestra un estado de carga y, si falla, un mensaje de error con la opción de reintentar
- **AND** no presenta una lista vacía como si no hubiera planes

#### Scenario: Paginación

- **GIVEN** un profesor con más planes que el límite de la página
- **WHEN** navega a la página siguiente
- **THEN** los planes cambian sin repetir filas y se conserva el orden del backend

### Requirement: Distinguir los filtros disponibles

La aplicación SHALL mostrar «Todos», «Personalizados» y «Copias» como filtros, con «Todos» seleccionado. Como el backend no distingue el origen del plan, los otros dos MUST quedar deshabilitados y explicar que requieren esa información. Trazabilidad: HU 4.

#### Scenario: Filtros no disponibles

- **GIVEN** que la persona abre «Planes»
- **WHEN** observa los filtros
- **THEN** «Todos» está activo y «Personalizados» y «Copias» están deshabilitados con una explicación

### Requirement: Consultar el detalle de un plan

La aplicación SHALL abrir `/planes/:planId` al elegir «Ver plan» y mostrar el objetivo, el alumno, el período, la fecha de registro, el comentario, los bloques de movilidad y core, los días con sus ejercicios y las prescripciones semanales. Si el plan no existe o no es visible, MUST informar el error y ofrecer volver al listado. Trazabilidad: HU 3 y HU 4.

#### Scenario: Detalle de un plan

- **GIVEN** un plan visible para la sesión
- **WHEN** la persona elige «Ver plan»
- **THEN** llega al detalle con la estructura del plan ordenada por día, ejercicio y semana

#### Scenario: Fecha de registro

- **GIVEN** un plan con fecha de registro
- **WHEN** se consulta el detalle
- **THEN** la pantalla muestra la fecha y hora en que se registró el plan

#### Scenario: Plan no disponible

- **GIVEN** un identificador de plan inexistente o ajeno
- **WHEN** la persona abre la URL del detalle
- **THEN** la pantalla informa que el plan no está disponible y ofrece volver al listado

### Requirement: Crear un plan desde el listado

La aplicación SHALL ofrecer «Crear plan» en el encabezado de `/planes` y llevar a la selección de alumno existente, sin duplicar el constructor. Trazabilidad: HU 1.

#### Scenario: Acción de alta

- **GIVEN** un profesor en «Planes»
- **WHEN** elige «Crear plan»
- **THEN** llega a la selección de alumnos asignados para continuar el alta

### Requirement: Respetar permisos de consulta

La aplicación SHALL mostrar «Planes» y sus rutas solo a una sesión con `plan:consultar`; mientras los permisos se cargan MUST NOT presentar el listado como disponible. La autorización real sigue en el backend. Trazabilidad: HU 4.

#### Scenario: Sin permiso de consulta

- **GIVEN** una sesión sin `plan:consultar`
- **WHEN** intenta abrir `/planes` por URL
- **THEN** la pantalla no muestra el listado y ofrece volver a un destino permitido

### Requirement: Operar el listado y el detalle con accesibilidad y en ambos tamaños

La aplicación SHALL usar tarjetas y enlaces accesibles, mantener el foco visible y permitir recorrer el listado y el detalle por teclado. El listado y el detalle MUST ser legibles y utilizables en móvil y escritorio. Trazabilidad: HU 4.

#### Scenario: Navegación por teclado

- **GIVEN** una persona que usa solo el teclado
- **WHEN** recorre «Planes» y el detalle
- **THEN** puede llegar a «Crear plan», a cada tarjeta y a «Ver plan», y volver al listado

#### Scenario: Vista móvil y de escritorio

- **GIVEN** una persona en un teléfono o en un escritorio
- **WHEN** recorre el listado y el detalle
- **THEN** las tarjetas y los bloques se leen y se accionan sin superposiciones
