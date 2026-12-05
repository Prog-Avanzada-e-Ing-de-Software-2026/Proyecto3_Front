# Spec Delta

## ADDED Requirements

### Requirement: Consultar el historial de un alumno asignado

La aplicación SHALL mostrar, dentro de la ficha del alumno en «Mis alumnos», el historial de planes del alumno asignado, paginado de a 10, con los estados de carga, vacío y error. Trazabilidad: HU 4.

#### Scenario: Historial con planes

- **GIVEN** un alumno con planes finalizados, vigente y futuros
- **WHEN** el profesor abre su ficha
- **THEN** ve todos sus planes del más reciente al más antiguo, con número, objetivo, fechas, profesor autor, semanas, días y situación

#### Scenario: Sin planes

- **GIVEN** un alumno sin planes
- **WHEN** el profesor abre su ficha
- **THEN** la sección informa que el alumno no tiene planes
- **AND** ofrece «Registrar plan»

#### Scenario: Error de carga

- **GIVEN** que el historial falla
- **WHEN** se abre la ficha
- **THEN** muestra un mensaje de error con la opción de reintentar

### Requirement: Mostrar la situación y el autor del plan

Cada plan del historial SHALL mostrar su situación como `Finalizado`, `Vigente` o `Futuro`, y el profesor que lo armó. Trazabilidad: HU 4.

#### Scenario: Plan vigente

- **GIVEN** un plan cuyas fechas incluyen la fecha actual
- **WHEN** se muestra en el historial
- **THEN** la tarjeta indica «Vigente» y muestra el profesor autor

#### Scenario: Plan finalizado o futuro

- **GIVEN** un plan con fechas pasadas o futuras
- **WHEN** se muestra en el historial
- **THEN** la tarjeta indica «Finalizado» o «Futuro» según corresponda

### Requirement: Abrir el detalle de cualquier plan del historial

La aplicación SHALL mostrar el detalle del plan dentro de la ficha al elegir «Ver plan», con bloques, días, ejercicios, prescripciones y la foto vigente de cada ejercicio. Trazabilidad: HU 4 y RN-39.

#### Scenario: Detalle desde el historial

- **GIVEN** un plan del historial
- **WHEN** el profesor elige «Ver plan»
- **THEN** ve el detalle con bloques, días, ejercicios y prescripciones
- **AND** puede volver al historial de la ficha

### Requirement: Respetar el acceso por rol

La aplicación SHALL mostrar el historial solo a una sesión con rol Profesor; la autorización real sigue en el backend. Trazabilidad: HU 4.

#### Scenario: Sin rol de profesor

- **GIVEN** una sesión que no es de profesor
- **WHEN** intenta acceder a la ficha de un alumno
- **THEN** la aplicación no muestra el historial de planes

### Requirement: Operar el historial con accesibilidad y en ambos tamaños

La aplicación SHALL usar tarjetas y botones accesibles, foco visible y navegación por teclado, y MUST ser legible y utilizable en móvil y escritorio. Trazabilidad: HU 4.

#### Scenario: Navegación por teclado

- **GIVEN** una persona que usa solo el teclado
- **WHEN** recorre la ficha del alumno
- **THEN** puede llegar a «Registrar plan», a cada «Ver plan» y volver al listado de alumnos

#### Scenario: Vista móvil y de escritorio

- **GIVEN** una persona en un teléfono o en un escritorio
- **WHEN** recorre el historial y el detalle
- **THEN** las tarjetas y los botones siguen siendo legibles y utilizables
