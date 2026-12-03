# Design

## Context

`AuthProvider` expone el resultado de `GET /api/auth/me` por medio de `useAuth`. Un 401 definitivo representa una sesión ausente. Los demás fallos exponen `error` y dejan `user` en nulo. `LoginPage` usa `useLogin` para enviar credenciales a `POST /api/auth/login`.

## Goals / Non-Goals

Mostrar la pantalla de acceso con un aviso ante una comprobación fallida y permitir ingresar desde allí. El cambio se limita a la presentación y navegación del frontend.

## Decisions

1. En `RequireAuth`, informar la espera mientras la comprobación esté pendiente. Cuando finalice, redirigir con reemplazo del historial a `/login` ante un error o una sesión ausente. El reemplazo evita volver con Atrás a la misma entrada que acaba de redirigir.
2. En `LoginPage`, leer `error` de `useAuth` para mostrar «No pudimos comprobar tu sesión. Si el problema persiste, intentá más tarde.» como alerta accesible junto al formulario. El estado del proveedor también cubre una visita directa a `/login`, por lo que pasar el error en el estado de navegación duplicaría el origen del aviso y dejaría fuera ese caso.
3. Usar el flujo existente de `useLogin` para intentar el ingreso. Cuando el backend conceda una sesión, `updateSession` reemplazará el resultado de la comprobación y la pantalla redirigirá a Inicio. Los errores de envío se presentan en el formulario por separado.
4. Componer una `LoadingCard` reutilizable a partir de `Card`. Recibe el mensaje y admite contenido visual opcional. `RequireAuth` la centra y pasa el logo y el mensaje de sesión. El mensaje tiene semántica de estado, y la animación del indicador respeta la preferencia de movimiento reducido. Un esqueleto dependiente de la ruta mostraría una estructura de pantalla antes de determinar si la sesión da acceso.

## Risks / Trade-offs

- Una visita privada se mantiene bloqueada durante un fallo de comprobación. Verificar que el login permanezca estable mientras persiste el fallo y que un ingreso exitoso después de la recuperación del servicio abra Inicio.
- Verificar por roles accesibles la espera, la redirección, el aviso y el formulario habilitado. Cubrir error de conexión y 5xx, 401 definitivo, visita directa a `/login` e ingreso posterior con una sesión de prueba.
- Los requisitos de base están en los cambios abiertos `add-app-layout` e `integrate-auth-session`. Para aplicar estos deltas al archivar, primero deben existir los requisitos correspondientes en las especificaciones principales.
