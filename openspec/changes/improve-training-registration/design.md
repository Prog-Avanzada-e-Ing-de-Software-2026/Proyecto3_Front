# Diseño

## Context

`/entrenar` mantiene el borrador en React Hook Form y lo limpia cuando el servidor confirma el guardado. La guía y las tarjetas están siempre abiertas. `AppProviders` usa el modo declarativo de React Router mediante `BrowserRouter`. El proyecto ya ofrece `AlertDialog` y `ConfirmationDialog`.

## Goals / Non-Goals

Proteger el borrador en la navegación interna, confirmar el registro y reducir el espacio que ocupa el formulario durante la carga. La persistencia local y los cambios al contrato HTTP quedan fuera del alcance.

## Decisions

- **Salida con borrador.** Basar el aviso en el estado de cambios del formulario. Un ejercicio agregado o un comentario ingresado activa el aviso. Los cambios de día, semana o panel plegado son preferencias de la vista. `useBlocker` necesita el enrutador de datos en la versión instalada. Configurar `createBrowserRouter` y `RouterProvider` con el árbol de rutas y proveedores actual, y usar el bloqueo solo en `/entrenar`. Se descarta interceptar enlaces individuales porque dejaría sin protección otras navegaciones internas, como Atrás cuando el destino sigue dentro de la aplicación. En el diálogo, «Seguir editando» cancela la navegación y «Salir y descartar» continúa hacia el destino elegido. Las redirecciones de sesión conservan prioridad.
- **Confirmación de registro.** Mantener la validación de Zod como paso previo. Si el formulario es válido, abrir un `AlertDialog` controlado con la descripción «Una vez registrado, el entrenamiento no se puede modificar ni eliminar». Solo «Registrar entrenamiento» ejecuta `useCreateEntrenamiento` con el cuerpo existente de `POST /api/entrenamientos`. El diálogo muestra el envío pendiente e impide confirmaciones repetidas. Ante error, volver al formulario con sus mensajes y valores para corregir o reintentar. Se usa el diálogo base controlado porque el disparador interno de `ConfirmationDialog` abriría antes del resultado de la validación.
- **Guía y tarjetas plegables.** Mantener abiertas por defecto `GuiaEntrenamiento` y cada `EjercicioEntrenamientoCard`. Mostrar siempre el título y un botón con `aria-expanded` y `aria-controls`. Ocultar el contenido manteniendo montados los campos de `SeriesEntrenamientoFields` y la selección de guía. Al detectar un error en un campo oculto, expandir la tarjeta antes de llevar el foco al campo o su mensaje.

## Risks / Trade-offs

- La adaptación del enrutador afecta la composición de la aplicación. Probar navegación, URL directa y redirecciones de autenticación junto con los escenarios de borrador. En pruebas de la ruta, usar un enrutador de memoria con el mismo modo de datos.
- Al enviar, el diálogo de registro conserva el control hasta que termine la operación. Si hay un intento de navegar en ese intervalo, evitar mostrar un segundo diálogo de descarte sobre el primero. Solo después de un guardado exitoso se limpia el borrador.
- Verificar en teclado y móvil el estado de los controles plegables, el foco al cancelar y la visibilidad de errores. Simular el éxito y el rechazo en el cliente HTTP existente.
