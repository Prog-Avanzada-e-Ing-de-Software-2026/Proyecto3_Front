# Design

## Context

En `/entrenar`, `RegistroEntrenamientoForm` coordina la guía y sus columnas. `GuiaEntrenamiento` conserva el día y la semana seleccionados. Cada `EjercicioEntrenamientoCard` gestiona el pliegue local y vuelve a abrirse al detectar un error de un intento posterior de finalización. La última carga se consulta desde `UltimaCarga` y el mismo componente se usa en el historial.

## Goals / Non-Goals

El diseño resuelve la jerarquía visual del formulario mediante los componentes de la feature y las primitivas de UI existentes. La ruta, los hooks de datos, el contrato HTTP y las reglas de validación se conservan según la propuesta.

## Decisions

- **Tarjeta de ejercicio.** Mantener visible un encabezado compacto con nombre y control de pliegue. Poner «Completado», con `Check`, junto a las acciones del cuerpo expandido. Ambos controles usan la lógica de pliegue actual. La acción «Completado» lleva el foco al control del encabezado antes de ocultar su botón. Un estado de completitud persistente introduciría semántica adicional y se descarta.
- **Estado vacío e iconos.** Reutilizar `EmptyState` en `EjerciciosRealizadosEditor` y el selector existente. En vacío, ubicar el único botón de catálogo dentro del mensaje. Con ejercicios, mostrar el botón en el encabezado. Conservar un destino de foco visible al quitar el último ejercicio o cerrar el selector. Usar `ClipboardList` y `Dumbbell` en los encabezados y marcarlos como decorativos junto al texto. Reservar el espacio del panel plegado de la guía para el icono y el control sin solapamientos.
- **Última carga.** Iniciar el pliegue en `EjercicioEntrenamientoCard` con «Ver última carga» como acción secundaria con texto, icono `Eye` e indicador de apertura. Mantener la consulta de `useUltimaCarga` al agregar el ejercicio y reutilizar su feedback de carga, ausencia y error. Cargar recién al abrir el detalle añadiría latencia a la consulta que hoy arranca al agregar. La interpretación propuesta para HU 8 mantiene la referencia disponible desde el alta y requiere una acción para mostrar sus detalles.
- **Guía responsive.** Inicializar el estado en `RegistroEntrenamientoForm` según el punto de quiebre `xl` que ya activa la guía lateral. En anchos menores la guía empieza plegada. Una sola instancia conserva las selecciones y una decisión manual durante el registro, incluso si cambia el ancho. Duplicar la guía por tamaño de pantalla complicaría el foco y la sincronización de día y semana.
- **Selector compartido.** Quitar el aviso en `EjercicioSelector` y mantener el formulario que transmite el nombre a `useEjercicios`. Una variante exclusiva de `/entrenar` duplicaría la presentación del mismo selector.

## Risks / Trade-offs

- El foco podría quedar dentro de contenido oculto al plegar o perderse al quitar el último ejercicio. Verificar con teclado su destino y que los controles plegados no sean alcanzables por tabulación.
- Los errores de validación podrían quedar ocultos en una tarjeta plegada con «Completado». Cubrir el intento de finalizar, la reapertura y el foco en el error.
- El estado inicial podría divergir de las columnas de la vista lateral. Verificar por debajo y a partir del punto de quiebre, con un único control de guía en cada tamaño.

## Verificación

Ampliar las pruebas de `RegistroEntrenamientoForm.test.tsx` para los recorridos del registro y las de guardado cuando corresponda. Simular el tamaño de pantalla para verificar el estado inicial y probar los estados de última carga desde el borde HTTP. Revisar en navegador el estado vacío, la tarjeta plegada, la última carga y la guía a 390 y 1440 px, con teclado y foco visible.
