# Spec Delta

## Purpose

Define cómo Inicio presenta los destinos habilitados de cada rol como accesos directos consistentes, legibles y accesibles, sin alterar la navegación.

## ADDED Requirements

### Requirement: Tarjetas de acceso con icono, título, descripción y flecha

Inicio SHALL presentar cada destino habilitado como una tarjeta que muestra el icono existente del destino, su etiqueta y una descripción breve. La tarjeta MUST incluir una indicación de navegación adecuada al tamaño de pantalla y MUST ser un único enlace interactivo.

#### Scenario: Tarjeta de un destino habilitado

- **GIVEN** una sesión con destinos visibles
- **WHEN** el usuario abre Inicio
- **THEN** cada destino aparece en una tarjeta con su icono, título y descripción
- **AND** cada tarjeta navega únicamente a la ruta original del destino

#### Scenario: Destino sin descripción

- **GIVEN** un destino visible que no tiene descripción asociada
- **WHEN** se renderiza su tarjeta
- **THEN** la tarjeta muestra el icono, el título y la flecha
- **AND** no se oculta el destino ni se inventa una descripción

### Requirement: Mismo diseño para los tres roles

Las tarjetas SHALL usar el mismo diseño para Alumno, Profesor y Administrador. Las diferencias entre roles MUST limitarse a los destinos habilitados y su contenido.

#### Scenario: Comparación entre roles

- **GIVEN** sesiones de Alumno, Profesor y Administrador
- **WHEN** cada una abre Inicio
- **THEN** todas ven tarjetas con la misma estructura, iconografía y jerarquía visual
- **AND** no existe una tarjeta destacada de forma particular por rol

### Requirement: Disposición responsive

La grilla SHALL mostrar dos columnas desde el breakpoint `sm` y una sola columna por debajo. En escritorio las tarjetas de una misma fila MUST tener altura uniforme; en móvil MUST ser compactas y horizontales, con el texto completo y sin scroll horizontal.

#### Scenario: Vista de escritorio

- **WHEN** Inicio se muestra en una pantalla de escritorio o tablet
- **THEN** las tarjetas se distribuyen en dos columnas
- **AND** las tarjetas de una fila comparten altura y alineación

#### Scenario: Vista móvil con título largo

- **GIVEN** el destino «Alumnos sin plan o por vencer»
- **WHEN** Inicio se muestra en una pantalla angosta
- **THEN** la tarjeta ocupa una columna
- **AND** el título y la descripción se leen completos sin desplazar el icono ni la flecha fuera de la tarjeta
- **AND** la página no presenta scroll horizontal atribuible a Inicio

### Requirement: Interacción, foco y movimiento reducido

El hover SHALL ser sutil: borde verde lima, fondo levemente teñido, título y flecha en verde lima, y contenedor del icono en verde sólido con icono oscuro. El foco por teclado MUST ser visible. La elevación y el desplazamiento de la flecha MUST respetar `prefers-reduced-motion`.

#### Scenario: Hover de tarjeta

- **WHEN** el usuario señala una tarjeta con un dispositivo que soporta hover
- **THEN** el borde, el fondo, el título, la flecha y el icono cambian de forma sutil
- **AND** el resto de la grilla no se desplaza

#### Scenario: Navegación por teclado

- **WHEN** el usuario recorre Inicio con Tab
- **THEN** cada tarjeta recibe foco una sola vez con un contorno visible
- **AND** Enter abre la ruta del destino

#### Scenario: Movimiento reducido

- **GIVEN** un sistema que solicita reducir movimiento
- **WHEN** el usuario interactúa con una tarjeta
- **THEN** no hay elevación ni desplazamiento animado

### Requirement: Destinos, permisos y estado vacío sin cambios

El rediseño SHALL conservar los destinos visibles, su orden, sus iconos, sus rutas y los filtros por rol y permiso. Si no hay destinos, MUST mostrarse el mensaje existente «No hay secciones disponibles.».

#### Scenario: Sesión sin destinos configurados

- **GIVEN** una sesión cuyo rol no tiene destinos configurados
- **WHEN** abre Inicio
- **THEN** ve el título y el texto secundario
- **AND** se muestra el mensaje «No hay secciones disponibles.»
- **AND** conserva Inicio y Mi cuenta en la navegación

#### Scenario: Destino oculto por permisos

- **GIVEN** un destino que las reglas existentes ocultan para la sesión
- **WHEN** el usuario abre Inicio
- **THEN** ese destino no aparece como tarjeta
- **AND** el rediseño no amplía el acceso
