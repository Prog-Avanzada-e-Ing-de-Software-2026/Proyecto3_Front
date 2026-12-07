# Diseño

## Context

`/mis-alumnos` ya permite abrir la ficha de un Alumno asignado. La pestaña «Entrenamientos» muestra un aviso pendiente. El historial del Alumno ya concentra listado, filtros, paginación y detalle en `HistorialEntrenamientosTable`, que recibe el identificador del perfil.

## Goals / Non-Goals

Completar la consulta de entrenamientos del Profesor dentro de la ficha. El cambio cubre listado y detalle en modo lectura. La última carga propia, el registro y la pestaña Seguimiento conservan su alcance actual.

## Decisions

- Montar `HistorialEntrenamientosTable` en `AlumnoFicha` al activar «Entrenamientos», usando `alumno.id` del Alumno seleccionado en `MisAlumnosPage`. Usar la ficha existente evita duplicar la navegación y la selección. Exponer solo la tabla desde la API pública de Entrenamientos para que Alumnos la consuma.
- Usar `useCan('entrenamiento:consultar')` y el estado `alumno.activo` para orientar al Profesor antes de consultar. Para ambos casos de bloqueo, mantener la pestaña y explicar el motivo dentro de ella. El servidor sigue verificando sesión, permiso, estado y asignación también al abrir el detalle.
- Reutilizar los hooks de Entrenamientos y la clave de historial por `alumnoId`, junto con el reinicio de filtros, paginación y detalle al cambiar de titular. El historial reutiliza su diálogo para conservar el mismo flujo de teclado y la devolución de foco al cerrar.

| Operación | Contrato existente                                                                    |
| --------- | ------------------------------------------------------------------------------------- |
| Historial | `GET /api/entrenamientos/historial/:alumnoId` con `page`, `limit` y fechas opcionales |
| Detalle   | `GET /api/entrenamientos/:entrenamientoId` con comentario, ejercicios, series y fotos |

## Risks / Trade-offs

- La consulta requiere que el Profesor tenga `entrenamiento:consultar` en la sesión. La interfaz explica la falta de permiso. Un cambio de asignación posterior a la apertura puede producir un `403`; en ese caso se muestra el rechazo del listado o detalle.
- Verificar desde la ruta real de Mis alumnos, con mocks en el cliente HTTP. Demostrar que el filtro es independiente para cada Alumno y que una ficha bloqueada carece de consultas de historial. Reutilizar las pruebas existentes de la tabla para fechas, paginación, vacío, error, fotos y detalle.
- Comprobar en móvil y escritorio la apertura de la ficha y el detalle por teclado. Al cerrar el diálogo, verificar que el foco vuelva a «Ver detalle».
