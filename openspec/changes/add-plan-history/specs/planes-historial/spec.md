# Spec Delta

## ADDED Requirements

### Requirement: Consultar el historial propio del alumno

La aplicación SHALL mostrar en `/historial` el historial de planes del alumno autenticado, paginado de a 10, con los estados de carga, vacío y error. Trazabilidad: HU 4.

#### Scenario: Historial con planes

- **GIVEN** un alumno con planes finalizados, vigente y futuros
- **WHEN** abre «Historial»
- **THEN** ve todos sus planes del más reciente al más antiguo, con número, objetivo, fechas, profesor autor, semanas, días y situación

#### Scenario: Sin planes

- **GIVEN** un alumno sin planes
- **WHEN** abre «Historial»
- **THEN** la pantalla informa que no tiene planes y no muestra una lista vacía como error

#### Scenario: Error de carga

- **GIVEN** que el historial falla
- **WHEN** la pantalla se monta
- **THEN** muestra un mensaje de error con la opción de reintentar

### Requirement: Consultar el historial de un alumno asignado

La aplicación SHALL ofrecer «Ver historial» en cada alumno de «Mis alumnos» y abrir `/historial/:alumnoId` con el nombre del alumno como contexto. Trazabilidad: HU 4.

#### Scenario: Acceso desde Mis alumnos

- **GIVEN** un profesor con un alumno asignado
- **WHEN** elige «Ver historial» para ese alumno
- **THEN** llega a la pantalla del historial con el nombre del alumno y sus planes

#### Scenario: Acceso directo

- **GIVEN** un profesor autenticado y una URL con el identificador de un alumno asignado
- **WHEN** abre la URL directamente
- **THEN** la pantalla carga el historial de ese alumno
- **AND** si el alumno no está disponible, informa el error y ofrece volver a «Mis alumnos»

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

La aplicación SHALL ofrecer «Ver plan» en cada tarjeta y llevar a `/planes/:planId` con el detalle existente, incluidas las fotos de los ejercicios. Trazabilidad: HU 4 y RN-39.

#### Scenario: Detalle desde el historial

- **GIVEN** un plan del historial
- **WHEN** la persona elige «Ver plan»
- **THEN** llega al detalle con bloques, días, ejercicios y prescripciones

### Requirement: Respetar permisos y estados de la pantalla

La aplicación SHALL mostrar el historial solo a una sesión con `plan:consultar`; mientras los permisos se cargan MUST NOT presentarlo como disponible. La autorización real sigue en el backend. Trazabilidad: HU 4.

#### Scenario: Sin permiso de consulta

- **GIVEN** una sesión sin `plan:consultar`
- **WHEN** intenta abrir `/historial` por URL
- **THEN** la pantalla no muestra planes y ofrece volver a un destino permitido

### Requirement: Operar el historial con accesibilidad y en ambos tamaños

La aplicación SHALL usar tarjetas y enlaces accesibles, foco visible y navegación por teclado, y MUST ser legible y utilizable en móvil y escritorio. Trazabilidad: HU 4.

#### Scenario: Navegación por teclado

- **GIVEN** una persona que usa solo el teclado
- **WHEN** recorre el historial
- **THEN** puede llegar a cada «Ver plan» y volver al listado

#### Scenario: Vista móvil y de escritorio

- **GIVEN** una persona en un teléfono o en un escritorio
- **WHEN** recorre el historial
- **THEN** las tarjetas se leen y se accionan sin superposiciones
