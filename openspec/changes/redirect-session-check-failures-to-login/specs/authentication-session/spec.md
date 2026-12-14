# Spec Delta

## MODIFIED Requirements

### Requirement: Recuperar la sesión al abrir HercFit

La aplicación SHALL distinguir una consulta pendiente, una sesión recuperada, la ausencia de sesión y un error de consulta. Trazabilidad: HU 14.

#### Scenario: Consulta pendiente

- **GIVEN** que se abre o recarga la aplicación
- **WHEN** aún se está comprobando la sesión
- **THEN** las acciones que dependen de permisos siguen indisponibles
- **AND** no se trata la espera como una sesión ausente

#### Scenario: Sesión vigente

- **GIVEN** que el usuario tiene una sesión recuperable
- **WHEN** la comprobación devuelve la sesión otorgada
- **THEN** la aplicación reconoce al usuario y usa los permisos informados por el backend

#### Scenario: Sin sesión

- **GIVEN** que se está comprobando la sesión
- **WHEN** el backend responde definitivamente con 401
- **THEN** la aplicación queda sin sesión activa
- **AND** la pantalla de inicio de sesión ofrece el formulario sin mostrar el aviso de fallo de comprobación

#### Scenario: Consulta fallida

- **GIVEN** que se está comprobando la sesión al abrir la aplicación, incluso si la visita comienza en `/login`
- **WHEN** la consulta falla por una causa distinta de un 401 definitivo
- **THEN** la pantalla de inicio de sesión muestra un aviso accesible de que no se pudo comprobar la sesión
- **AND** el formulario permite intentar el ingreso y las acciones protegidas siguen indisponibles

#### Scenario: Ingreso después de una consulta fallida

- **GIVEN** que la persona está en la pantalla de inicio de sesión con un aviso por una comprobación fallida
- **WHEN** el backend acepta sus credenciales
- **THEN** la aplicación abre el panel principal con la sesión concedida
