# Proposal

## Why

La HU 14 requiere iniciar y cerrar sesión. HercFit ya comprueba y recupera la sesión y adapta Inicio al rol, pero `/login` todavía no ofrece un formulario.

## What Changes

- Permitir el ingreso con email y contraseña. Tras el éxito, abrir Inicio con la sesión devuelta por el backend y conservar el filtrado existente por rol.
- Mostrar el mismo rechazo para credenciales inválidas y usuarios dados de baja (HU 14, RN-34), sin identificar el dato que falló.
- Ofrecer el cierre de sesión desde el encabezado y retirar el acceso a las pantallas privadas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `authentication-session`: amplía el delta de `integrate-auth-session` con los comportamientos de ingreso y cierre voluntario, sin redefinir la recuperación de sesión.

## Impact

Consume `POST /api/auth/login` y reutiliza `GET /api/auth/me` y `POST /api/auth/refresh`. Swagger no expone un endpoint de cierre: el contrato actual lo delega al navegador.

## Fuera de alcance

Restauración de contraseña (HU 15), cambios en los roles y destinos, revocación de tokens en el servidor y cambios en el backend o el despliegue.
