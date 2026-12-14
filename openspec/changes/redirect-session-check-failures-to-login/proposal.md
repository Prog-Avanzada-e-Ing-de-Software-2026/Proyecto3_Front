# Proposal

## Why

Cuando falla la comprobación de sesión, una visita a una página privada queda detenida en un aviso que pide recargar. La pantalla de inicio de sesión ofrece un lugar para informar el problema y volver a intentar el acceso.

## What Changes

- Redirigir a `/login` cuando falle la comprobación de sesión de una visita a una ruta privada.
- Mostrar una tarjeta de carga con el logo y un mensaje mientras se comprueba la sesión antes de entrar a una ruta privada.
- Mostrar en `/login` un aviso accesible sobre el fallo y permitir enviar de nuevo las credenciales desde esa pantalla.
- Mantener el acceso privado condicionado a una sesión confirmada y distinguir una sesión ausente de un fallo de comprobación.

## Capabilities

### New Capabilities

### Modified Capabilities

- `app-navigation`: tarjeta de carga durante la comprobación en rutas privadas y redirección a la pantalla de acceso ante un fallo (HU 14).
- `authentication-session`: aviso y posibilidad de iniciar sesión después de que falle la comprobación (HU 14).

## Impact

El guard de rutas privadas y la pantalla de acceso consumen el estado de sesión existente. Se usan `GET /auth/me` para comprobar la sesión y `POST /auth/login` para iniciar sesión, bajo el prefijo `/api`. Ambos endpoints ya existen.

## Fuera de alcance

Cambios en el backend, contratos, cookies, renovación de sesión y vista del historial de entrenamientos.
