# Design

## Context

El frontend ya tiene `AuthLayout`, una feature `auth`, formularios compartidos y un cliente HTTP con renovación de sesión ante 401. El backend confirmó los dos POST públicos en el OpenAPI local; no existe una operación para validar el token sin consumirlo.

## Goals / Non-Goals

**Objetivo:** integrar ambas pantallas con el contrato de HU 15, proteger el token y mantener el inicio de sesión independiente.

**No objetivos:** agregar un cliente HTTP, administrar la vigencia del enlace o cambiar la gestión de sesiones.

## Decisions

| Decisión                                                                                                                                                                                                                                                                                                                                                                              | Alternativa descartada y motivo                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Agregar `/solicitar-restauracion` y `/restaurar-contrasena` bajo el `AuthLayout`, fuera de `RequireAuth`. Extender `LoginPage` únicamente con el enlace de acceso.                                                                                                                                                                                                                    | Reutilizar el formulario de ingreso como asistente mezclaría flujos y no daría al correo una ruta de confirmación independiente.                                                                        |
| Reutilizar los controles y RHF/Zod; las páginas usan dos mutaciones de `auth` sin reintentos automáticos, que llaman al servicio de la feature y al cliente HTTP compartido. Reutilizar la exclusión de renovación para ambas rutas públicas.                                                                                                                                         | Un cliente HTTP por pantalla duplicaría timeout, proxy y normalización de errores. Reenviar una confirmación automáticamente podría confundir un éxito cuya respuesta se perdió con un enlace inválido. |
| Tratar `202` como aceptación neutral y `204` como respuesta vacía. Usar `ApiError.code` y mapear únicamente detalles de campos conocidos; los demás llevan un mensaje seguro del formulario.                                                                                                                                                                                          | No interpretar textos de error para inferir el estado del enlace ni mostrar detalles que puedan exponer datos sensibles.                                                                                |
| Capturar el token solo en memoria de la pantalla y reemplazar la URL sin recargar ni añadir una entrada al historial. No incluir el token o la contraseña en claves de caché, caché persistente, logs o analítica; liberar datos sensibles de la mutación al terminar.                                                                                                                | Mantener el token en la URL o almacenarlo para soportar recargas prolongaría su exposición; si se recarga, se puede reabrir el enlace del correo.                                                       |
| Alternar la visibilidad de cada contraseña con un control independiente dentro de su campo: nombre accesible que anuncia la acción inversa, `aria-controls` hacia su input, y sin fondo hover que cubra el borde del campo.                                                                                                                                                            | Un único control para ambos campos impide revisar solo la confirmación; un botón superpuesto con fondo propio pinta sobre el borde del campo y borra su contorno.                                        |
| Servir el documento de confirmación con `Referrer-Policy: no-referrer` desde la respuesta inicial en desarrollo y producción. Aplicar la cabecera al HTML de la SPA: el fallback de `serve` resuelve las rutas al mismo archivo, y la navegación interna conserva la política del documento. Verificar que la política se aplique también al navegar dentro de la SPA a esa pantalla. | Configurar la política recién al montar el formulario no protege las solicitudes iniciales del documento.                                                                                               |

## Risks / Trade-offs

- **Exposición del token.** Además de retirar el parámetro, comprobar que el entorno que sirve la SPA no registre ni analice la URL original. La política de referencia no oculta la URL al servidor que entrega el documento.
- **Confirmación ambigua.** Tras errores de red, timeout o `5xx`, sugerir probar la contraseña nueva antes de pedir otro enlace; no asumir que la operación fracasó.
- **Accesibilidad.** Asociar etiquetas y errores a sus campos, anunciar resultados y mantener foco y navegación por teclado. Verificar carga, error y éxito en móvil y escritorio.

## Migration Plan

El despliegue del frontend debe servir el acceso directo a `/restaurar-contrasena` y su política de referencia antes de que el entorno emita enlaces hacia esa URL. El valor de `AUTH_RESTORACION_URL_FRONTEND` y el dominio final los define el entorno de despliegue; este cambio no modifica el backend.

## Verification

Pruebas test-first con Vitest y Testing Library, mock del borde HTTP y navegación real del router en los casos de integración. En navegador, comprobar la carga directa, el reemplazo de URL y la política antes de las solicitudes de recursos. Para el E2E con backend local, usar únicamente una cuenta descartable y el receptor de correo del entorno de prueba.
