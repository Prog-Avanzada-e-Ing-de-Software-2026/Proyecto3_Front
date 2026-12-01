# Tasks

## 1. Ingreso

- [x] 1.1 Conectar el formulario accesible de `/login` con el servicio de autenticación; verificar con comprobaciones temporales la validación, un solo envío mientras está pendiente, el mensaje uniforme para `401` y el reintento después de un error de conexión o del servidor. Requisitos «Enviar credenciales desde la pantalla de acceso» e «Informar el rechazo sin revelar la causa».
- [x] 1.2 Aplicar la sesión devuelta y navegar a Inicio. Verificar la redirección y los destinos habilitados para Alumno, Profesor y Administrador sin cambiar la navegación existente. Requisito «Abrir Inicio al conceder acceso».

## 2. Cierre voluntario

- [ ] 2.1 Agregar la acción de cierre al encabezado y coordinar la expiración de ambas cookies, la limpieza de sesión y caché y la renovación en curso. Verificar que el navegador vuelva a `/login`, no recupere datos privados al recargar o al volver atrás y no restaure la sesión al terminar una renovación pendiente. Requisito «Cerrar sesión de forma voluntaria».

## 3. Verificación de integración

- [ ] 3.1 Comprobar el flujo completo contra el backend local a través del proxy de Vite, en escritorio y móvil. Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate complete-auth-login --strict`. No dejar archivos de test nuevos en el repositorio. Todos los requisitos.

Verificación del ingreso: el acceso anónimo a una ruta privada redirigió a `/login` y el backend devolvió el rechazo genérico con datos de prueba sintéticos en escritorio y a 390 px. El ingreso exitoso y el menú de cada rol se verificaron con pruebas temporales aisladas. Queda por verificar el ingreso exitoso con una cuenta autorizada contra el backend local.

Verificación del cierre: en una sola pestaña, el cierre retiró el acceso de inmediato y canceló una renovación pendiente. El nuevo ingreso no esperó la respuesta anterior y la nueva sesión siguió activa al recargar. Se verificó con cuentas ficticias contra un servidor de prueba local. Queda pendiente comprobar el cierre con una cuenta autorizada contra el backend local.

**Deuda técnica (2.1):** el cierre no cancela una renovación iniciada en otra pestaña. Se reprodujo en navegador: tras cerrar sesión en la primera pestaña, la respuesta pendiente de la segunda volvió a escribir la cookie de acceso y permitió abrir «Mi cuenta» de nuevo. La revisión no aprobó el cambio. Se difiere la corrección de este caso y la tarea queda abierta.
