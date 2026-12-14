# Proposal

## Why

Un usuario que olvidó su contraseña necesita recuperar el acceso sin asistencia y sin que HercFit revele si hay una cuenta asociada a su correo (HU 15).

## What Changes

- Incorporar «Olvidé mi contraseña» en el inicio de sesión y una pantalla pública para solicitar un enlace. Una solicitud aceptada muestra la respuesta neutral del backend.
- Abrir una pantalla pública desde el enlace del correo. Permitir elegir una contraseña nueva, manejar los errores del contrato y ofrecer volver al inicio de sesión después de confirmar, sin iniciar sesión automáticamente.
- Retirar el token de la URL al leerlo y evitar que salga de la pantalla excepto en el cuerpo de la confirmación autorizada.

## Capabilities

### New Capabilities

- `restauracion-contrasena`: solicitud pública de un enlace y confirmación de una contraseña nueva (HU 15).

### Modified Capabilities

Ninguna. Se agrega un enlace en el ingreso sin cambiar el contrato de sesión existente.

## Impact

| Endpoint público verificado en OpenAPI local | Resultado                                    |
| -------------------------------------------- | -------------------------------------------- |
| `POST /api/auth/password-reset/request`      | `{ email }` → `202` con `message`.           |
| `POST /api/auth/password-reset/confirm`      | `{ token, newPassword }` → `204` sin cuerpo. |

Ambos endpoints existen. Si la API no responde, la interfaz muestra un error recuperable sin afirmar que la operación se completó. La ruta de confirmación se coordina con `AUTH_RESTORACION_URL_FRONTEND` en el entorno que emite los correos.

## Fuera de alcance

Cambios de backend, correo, vencimiento o consumo de enlaces, endpoints adicionales, dependencias nuevas, cambios de CORS y cambios en el ciclo de sesión.
