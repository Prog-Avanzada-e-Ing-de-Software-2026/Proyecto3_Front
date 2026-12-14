# Diseño

## Context

El flujo A-01 → A-02 → A-03 acordado en el chat «Planificar flujo de HU 8» de FullContext se integra en el destino existente «Entrenar». La PR #11 aporta la consulta del plan vigente y el historial existente aporta el perfil del Alumno, catálogo, fotos y última carga. La escritura se coordina con el cambio `register-entrenamiento` del backend.

## Goals / Non-Goals

- Completar la carga desde móvil y escritorio con la guía y el formulario disponibles en la misma pantalla.
- Reutilizar las lecturas de la aplicación. La HU se limita al registro local y su finalización. La recuperación de borradores tras recargar y los cambios en Planes o Historial quedan fuera de alcance.

## Decisions

### Navegación y acceso

Montar la página de registro en `/entrenar` bajo la navegación de Alumno. Usar la sesión y el permiso existente `entrenamiento:crear` para la ruta y su enlace. Consultar `usePerfilAlumno` y, con su ID, `usePlanVigente` a través de la API pública de cada capacidad. El backend valida el estado activo. Para el plan vigente distinguir `404 PLAN_VIGENTE_NO_ENCONTRADO` de un fallo de servicio o acceso.

### Guía y formulario local

- La guía usa movilidad y core del plan y fuerza del día elegido. Las prescripciones se seleccionan por semana y se presentan con los campos que entrega Planes. Los selectores de guía conservan las entradas al cambiar y la guía queda disponible mientras se completa el formulario.
- Separar guía, editor de ejercicios y series, y resultado de finalización en componentes de entrenamientos. Usar React Hook Form y Zod para las entradas y su validación. La página coordina las consultas y la mutación. El borrador queda en memoria durante la pantalla. Se eligió este alcance porque el flujo de FullContext requiere una sola escritura al finalizar.
- Reutilizar `EjercicioSelector` y `FotoEjercicio` mediante la API pública de Ejercicios, y `useUltimaCarga` y la vista de última carga de Entrenamientos. Identificar un ejercicio por ID en ambos orígenes. Presentar la última carga como referencia y mantener las series editables. La unidad se muestra donde el contrato la provee, sin ampliar el detalle de Planes.

### Contratos

| Operación              | Contrato                                                                                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resolver Alumno propio | `GET /api/alumnos/me`                                                                                                                                    |
| Cargar guía            | `GET /api/planes/vigente/:alumnoId`, disponible con [Proyecto3_Back #20](https://github.com/Prog-Avanzada-e-Ing-de-Software-2026/Proyecto3_Back/pull/20) |
| Elegir un ejercicio    | `GET /api/ejercicios` con la búsqueda y paginación existentes                                                                                            |
| Mostrar referencia     | `GET /api/entrenamientos/ultima-carga/:ejercicioId`, que puede devolver `ultimaCarga: null`                                                              |
| Finalizar              | `POST /api/entrenamientos`, acordado en FullContext y verificado en la rama de backend `feature/register-entrenamiento`                                  |

- La mutación pasa por `entrenamientos.service.ts` y el cliente compartido. Envía `ejercicios` con `ejercicioId` y `series` de `cantidad` y `peso` opcional, más `comentario` opcional. El servidor resuelve titular, fecha y plan vigente al guardar. Día, semana y prescripciones son datos de la guía. Si en ese momento hay otro plan vigente, se registra contra ese plan.
- El `201` acordado devuelve `id`, `fecha` y `plan` con `id` y `numeroPlan`. La interfaz confirma con esos valores, limpia el formulario e invalida las consultas del historial del titular y la última carga de los ejercicios enviados.
- Usar el contrato de errores existente. Para `400`, señalar los campos cuando el servidor los identifique. Para `401/403`, aplicar el flujo de sesión o acceso. Para `404 EJERCICIO_NO_ENCONTRADO`, permitir corregir el ejercicio. Para `409 PLAN_VIGENTE_NO_ENCONTRADO`, conservar el formulario, refrescar el plan y bloquear el cierre mientras falte plan. Un fallo de la operación muestra un mensaje de guardado no disponible y permite reintentar cuando corresponda. Confirmar estas respuestas contra el contrato de backend antes de activar el flujo en un entorno integrado.

### Responsabilidades del dominio de backend

El backend valida que el Alumno pueda registrar (RN-34). El caso de uso obtiene la fecha del servidor y solicita el plan vigente al módulo de Planes. La creación del agregado exige el plan para asociarlo y rechaza la operación si no hay uno vigente (RN-16 a RN-18). El validador del dominio garantiza ejercicios únicos y los mínimos de finalización (RN-21 y RN-23), y el valor `Serie` garantiza cantidad y peso válidos (RN-22). La interfaz anticipa los errores para permitir la corrección.

## Risks / Trade-offs

- La consulta de plan y la escritura se despliegan por separado. Verificar ambos contratos con respuestas de prueba y realizar la comprobación integral cuando estén disponibles. La fecha y el plan efectivos se conocen al guardar.
- La guía y las series pueden ocupar varias pantallas en móvil. Agrupar la información por bloques y ejercicios, etiquetar cada control y vincular errores a sus campos. Al agregar un ejercicio o quitar una serie, conservar un recorrido de foco útil. Verificar teclado, foto y errores en móvil y escritorio.
- Verificar primero el formulario y la ruta con Testing Library, y las peticiones con mocks del cliente HTTP. Cubrir especialmente duplicados entre orígenes, peso cero y ausente, cambios de guía, fallos de guardado y el historial tras la confirmación contra API.
