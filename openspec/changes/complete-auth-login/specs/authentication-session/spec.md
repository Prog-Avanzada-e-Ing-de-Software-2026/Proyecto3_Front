# Spec Delta

## ADDED Requirements

### Requirement: Enviar credenciales desde la pantalla de acceso

La aplicación SHALL permitir el inicio de sesión con email y contraseña y evitar envíos duplicados mientras espera la respuesta. Trazabilidad: HU 14.

#### Scenario: Datos de entrada inválidos

- **GIVEN** que la persona abrió `/login`
- **WHEN** intenta ingresar sin email, con un email de formato inválido o sin contraseña
- **THEN** la aplicación informa el problema en el campo correspondiente y no envía la solicitud

#### Scenario: Solicitud pendiente

- **GIVEN** que la persona completó el formulario con datos de formato válido
- **WHEN** envía el formulario
- **THEN** la aplicación indica que está procesando el ingreso y no permite reenviar el formulario hasta recibir una respuesta

### Requirement: Abrir Inicio al conceder acceso

La aplicación SHALL llevar a la persona a Inicio al autenticarla y mostrar únicamente las funciones que le correspondan conforme a la navegación vigente. Trazabilidad: HU 14.

#### Scenario: Ingreso exitoso

- **GIVEN** que la persona ingresó las credenciales correctas de una cuenta activa
- **WHEN** el backend acepta el ingreso
- **THEN** la persona llega a Inicio (`/`) y ve los destinos habilitados para su sesión

### Requirement: Informar el rechazo sin revelar la causa

La aplicación SHALL presentar el mismo mensaje general cuando el backend rechaza las credenciales o la cuenta está dada de baja. Trazabilidad: HU 14, RN-34.

#### Scenario: Credenciales inválidas o cuenta dada de baja

- **GIVEN** un formulario completo con datos de formato válido
- **WHEN** el backend responde con `401` por email desconocido, contraseña incorrecta o cuenta dada de baja
- **THEN** la persona permanece en `/login` y recibe el mismo mensaje, sin identificar el dato ni la causa del rechazo

#### Scenario: Fallo de conexión o servidor

- **GIVEN** que la persona envió el formulario
- **WHEN** la solicitud falla por un problema de conexión o del servidor
- **THEN** la aplicación informa que no pudo completar el ingreso, sin atribuir el fallo a las credenciales, y permite volver a intentar

### Requirement: Cerrar sesión de forma voluntaria

La aplicación SHALL ofrecer el cierre de sesión desde el encabezado y retirar el acceso a la sesión anterior en el navegador actual. Trazabilidad: HU 14.

#### Scenario: Cierre desde una página privada

- **GIVEN** que la persona tiene una sesión activa
- **WHEN** selecciona «Cerrar sesión»
- **THEN** vuelve a `/login` y los datos privados de la sesión anterior dejan de estar disponibles
- **AND** recargar o abrir una URL privada no restaura la sesión cerrada
