# Restauración de contraseña

## Purpose

Permitir que un usuario recupere el acceso a HercFit mediante un enlace de restauración sin revelar si su correo está asociado a una cuenta.

## ADDED Requirements

### Requirement: Solicitar un enlace sin revelar la cuenta

Desde «Olvidé mi contraseña», el usuario SHALL poder abrir un formulario público para solicitar un enlace con su correo electrónico. Trazabilidad: HU 15.

#### Scenario: Solicitud aceptada con respuesta neutral

- **GIVEN** un correo válido, esté o no asociado a una cuenta habilitada
- **WHEN** se envía la solicitud
- **THEN** el envío queda deshabilitado mientras la respuesta está pendiente
- **AND** ante el `202` se muestra «Si el email corresponde a una cuenta habilitada, recibirás un enlace para restaurar tu contraseña.» sin afirmar que la cuenta existe o que se envió un correo

#### Scenario: Correo inválido

- **GIVEN** un correo vacío, con formato inválido o de más de 254 caracteres
- **WHEN** se intenta enviar el formulario
- **THEN** se informa el error en el campo y no se envía la solicitud

#### Scenario: Error al solicitar

- **GIVEN** una solicitud enviada
- **WHEN** la API devuelve `SOLICITUD_INVALIDA`, falla la conexión o llega un `5xx`
- **THEN** se muestran los errores de validación aplicables o un mensaje genérico para los demás fallos
- **AND** el formulario permite corregir o reintentar

### Requirement: Abrir el enlace sin consumirlo ni exponer su token

La pantalla de confirmación SHALL ser pública. Abrir el enlace MUST NOT validar ni consumir el token. El token SHALL retirarse de la URL sin perderlo mientras el formulario siga abierto. Trazabilidad: HU 15.

#### Scenario: Abrir el enlace recibido por correo

- **GIVEN** que se abre `/restaurar-contrasena?token=<token>` sin sesión
- **WHEN** se carga la pantalla
- **THEN** se muestra el formulario y desaparece el parámetro de la entrada actual del historial
- **AND** no se envía una petición de validación ni confirmación al abrir la pantalla
- **AND** la pantalla aplica `Referrer-Policy: no-referrer` y no registra, almacena de forma persistente ni envía a analítica el token ni la URL original

#### Scenario: Falta el token

- **GIVEN** un enlace sin token o una recarga después de retirarlo de la URL
- **WHEN** se abre la pantalla
- **THEN** se ofrece solicitar otro enlace sin permitir enviar la confirmación

### Requirement: Definir una contraseña nueva sin iniciar sesión

El formulario SHALL exigir una contraseña de al menos ocho caracteres y una confirmación idéntica. Enviará únicamente el token y la contraseña nueva sin recortarla. Trazabilidad: HU 15.

#### Scenario: Contraseña inválida o confirmación diferente

- **GIVEN** una contraseña corta o una confirmación que no coincide
- **WHEN** se intenta confirmar
- **THEN** se muestra el error junto al campo y no se envía la petición

#### Scenario: Mostrar u ocultar cada contraseña

- **GIVEN** el formulario con la contraseña nueva y su confirmación
- **WHEN** se activa el control de visibilidad de uno de los dos campos
- **THEN** solo ese campo muestra el texto escrito y el control anuncia la acción inversa
- **AND** el valor se conserva, el foco permanece en el control y no se envía el formulario
- **AND** cada control está asociado a su campo y es operable con teclado y lector de pantalla

#### Scenario: Confirmación exitosa

- **GIVEN** un enlace utilizable y una contraseña válida confirmada
- **WHEN** se envía la contraseña nueva
- **THEN** se deshabilita el envío mientras se espera la respuesta
- **AND** ante el `204`, se muestra «La contraseña se restableció correctamente» y se ofrece volver a iniciar sesión, sin iniciar sesión automáticamente

#### Scenario: Enlace no utilizable

- **GIVEN** una confirmación enviada
- **WHEN** la API devuelve `TOKEN_RESTAURACION_INVALIDO`
- **THEN** se indica que el enlace no es válido y se ofrece solicitar otro sin distinguir la causa

#### Scenario: Validación devuelta por el backend

- **GIVEN** una confirmación enviada
- **WHEN** la API devuelve `CREDENCIAL_DEBIL` o `SOLICITUD_INVALIDA`
- **THEN** se informa el error en el campo que corresponda, o en el formulario si no corresponde a un campo visible
- **AND** se permite corregir la entrada y volver a confirmar si el enlace es utilizable

#### Scenario: Resultado de confirmación desconocido

- **GIVEN** una confirmación enviada
- **WHEN** se pierde la respuesta, falla la red o el servidor devuelve un `5xx`
- **THEN** no se declara éxito ni se reenvía automáticamente
- **AND** se indica que no se pudo confirmar el resultado y se sugiere probar la contraseña nueva antes de solicitar otro enlace
