# Spec Delta

## MODIFIED Requirements

### Requirement: Acceso coherente a los destinos

La aplicación SHALL usar el rol de la sesión para mostrar los destinos exclusivos en la navegación y controlar su acceso directo. Trazabilidad: HU 14.

#### Scenario: Comprobación de sesión pendiente

- **GIVEN** una visita a un destino privado
- **WHEN** la comprobación sigue pendiente
- **THEN** se muestra una tarjeta centrada con el logo HercFit, un indicador visual y un mensaje accesible de comprobación de sesión
- **AND** los destinos protegidos permanecen indisponibles

#### Scenario: Comprobación de sesión fallida

- **GIVEN** una visita a un destino privado
- **WHEN** la comprobación falla por una causa distinta de un 401 definitivo
- **THEN** la aplicación redirige a `/login` y el destino privado permanece indisponible

#### Scenario: Acceso directo sin sesión

- **GIVEN** una visita por URL directa a un destino privado
- **WHEN** la comprobación termina sin una sesión activa
- **THEN** la aplicación redirige a `/login`, una página pública

#### Scenario: Acceso directo con un rol distinto

- **GIVEN** una sesión confirmada y un destino exclusivo de otro rol
- **WHEN** la persona abre la URL, aunque su rol comparta permisos con el rol admitido
- **THEN** la aplicación redirige al panel principal (`/`)

#### Scenario: Acceso a un destino común

- **GIVEN** una sesión confirmada
- **WHEN** la persona abre el panel principal o Mi cuenta
- **THEN** la aplicación muestra esa página

#### Scenario: Sesión sin destinos habilitados

- **GIVEN** una sesión confirmada
- **WHEN** la persona abre el panel principal y carece de destinos de negocio habilitados
- **THEN** se muestra un estado que informa que no hay secciones disponibles
