# Spec Delta

## MODIFIED Requirements

### Requirement: Navegación adaptable por experiencia

La aplicación SHALL presentar los destinos habilitados del perfil y señalar el destino activo. Referencias de navegación: HU 3–5, 8–13, 22 y 25–29, más HU 2 dentro de Catálogo.

#### Scenario: Navegación de escritorio

- **GIVEN** una sesión confirmada con destinos habilitados
- **WHEN** la persona abre la aplicación en escritorio
- **THEN** encuentra la barra lateral debajo del encabezado de ancho completo
- **AND** la barra empieza desplegada y muestra los nombres de los destinos

#### Scenario: Contraer y expandir la barra lateral

- **GIVEN** que la persona usa la barra lateral en escritorio
- **WHEN** activa su botón de ícono con el mouse o el teclado
- **THEN** puede alternar entre una barra con los nombres visibles y una columna de íconos que deja más espacio para el contenido
- **AND** los destinos mantienen sus nombres accesibles, sus etiquetas al enfocar o señalar los íconos y el indicador de página activa

#### Scenario: Volver a abrir la aplicación con la barra desplegada

- **GIVEN** que la persona contrajo la barra lateral
- **WHEN** recarga o vuelve a abrir la aplicación
- **THEN** la barra lateral aparece desplegada

#### Scenario: Navegación móvil

- **GIVEN** una sesión confirmada con destinos habilitados
- **WHEN** la persona abre la aplicación en móvil
- **THEN** encuentra los destinos en una barra inferior tanto si es alumno como si es profesor o administrador
- **AND** la barra muestra los nombres y el control para contraer queda fuera de la navegación móvil

#### Scenario: Menú provisional del Profesor

- **GIVEN** una sesión de Profesor y las decisiones de navegación y de catálogo pendientes (`DW-03`, `D-01a`)
- **WHEN** el Profesor consulta la navegación
- **THEN** encuentra Inicio, Mis alumnos (HU 22) y Alumnos sin plan o por vencer (HU 5), y el acceso al Catálogo queda reservado al Administrador
