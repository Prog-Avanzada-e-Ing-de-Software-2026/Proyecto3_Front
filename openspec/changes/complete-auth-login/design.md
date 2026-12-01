# Design

## Context

`LoginPage` solo muestra un aviso. Ya existen `authService.login`, `useAuth().updateSession`, los guards y la navegación por rol. El Swagger local confirmó el cuerpo `{ email, password }`, la respuesta de sesión y el rechazo uniforme `401`. No hay endpoint de cierre.

## Goals / Non-Goals

**Objetivo:** completar la HU 14 sobre la sesión existente, sin crear otro proveedor ni trasladar al frontend reglas de autorización o de baja.

**Fuera de alcance:** modificar el backend, cambiar las cookies emitidas o agregar dependencias.

## Decisions

1. **Formulario en la ruta existente.** `LoginPage` usa React Hook Form y un esquema Zod para presencia y formato, sin modificar la contraseña ingresada. Un hook de mutación llama al servicio existente; al recibir la sesión, la entrega al proveedor y navega a `/` con reemplazo de historial. Se reutilizan los controles de formulario compartidos cuando encajen. No se llama a la API directamente desde la página ni se duplica el filtrado de destinos.
2. **Mensajes por clase de fallo.** El `401` produce un único mensaje de formulario. Los errores de conexión y servidor no se presentan como rechazo de credenciales. Los campos tienen etiquetas y errores asociados, y los estados de envío y error se anuncian a tecnologías de asistencia.
3. **Cierre local según el contrato vigente.** El encabezado invoca una operación de sesión que expira `access` con ruta `/` y `refresh` con ruta `/api/auth`, sin leer ni copiar sus valores. Son las rutas definidas en `src/modules/auth/presentation/sesion.service.ts` del backend. Reutilizar la limpieza de estado y caché del proveedor. Coordinar el cierre con una renovación en curso para que no vuelva a activar la sesión ni repueble sus datos. No se inventa un endpoint ni se simula un cierre borrando solo el estado de React.

## Risks / Trade-offs

- **Host de las cookies:** el cierre desde el navegador requiere que la interfaz pueda expirar las cookies del host que las emitió. La verificación local usa el proxy `/api` de Vite; esto no acredita un despliegue con API en otro host.
- **Alcance del cierre:** el cierre local se limita al navegador actual y no revoca tokens en el servidor.
- **Renovación en otra pestaña:** la cancelación solo cubre la pestaña que inicia el cierre. Una respuesta pendiente de otra pestaña puede volver a escribir la cookie de acceso compartida; el hallazgo se mantiene como deuda técnica (tarea 2.1).
- **Verificación sin incorporar archivos de test:** ejecutar las pruebas existentes y usar comprobaciones temporales descartables para los escenarios nuevos. Probar en navegador la navegación y el cierre, incluida la recarga y la expiración de ambas cookies. Usar datos de prueba autorizados para los casos que requieran una cuenta.
