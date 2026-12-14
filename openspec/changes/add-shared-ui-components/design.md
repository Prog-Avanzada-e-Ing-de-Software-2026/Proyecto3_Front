# Design

## Context

`components/ui` ya tiene Button e Input adaptados al tema. La paginación vive en `components/pagination` y cada feature administra su consulta y sus reglas de validación.

## Goals / Non-Goals

Proveer piezas componibles que conserven semántica y comportamiento de teclado. Las pantallas deciden los datos, permisos y operaciones que ofrecen.

## Decisions

- Adaptar el registro Radix de shadcn/ui. Instalar solo las primitivas interactivas requeridas y usar los tokens de HercFit. Las piezas se distribuyen en `forms/`, `dialogs/` y la raíz de `components/ui`.
- Mantener Field como composición de etiqueta, control, ayuda y error. Textarea admite props nativas y `register`. Select y Checkbox exponen el estado controlado que necesita `Controller`. Los esquemas Zod permanecen en cada feature.
- Construir ConfirmationDialog sobre AlertDialog. El consumidor entrega `onConfirm` y devuelve la promesa de su operación. La confirmación exitosa cierra el diálogo, y el rechazo muestra un mensaje y permite reintentar. La cancelación deja la operación sin ejecutar.
- Extender la tabla semántica de shadcn/ui con `headers` y `rows`. Cada fila aporta un ID estable y sus celdas en el orden de las columnas. Las celdas admiten cualquier nodo React. El pie opcional recibe filas de resumen y permite combinar celdas con colSpan. No se agrega un motor de tabla porque los listados actuales delegan filtros y paginación a sus features.
- Mantener la composición de shadcn/ui para tarjetas, menús y alertas. EmptyState adapta encabezado, descripción y acción opcional del componente Empty.

## Risks / Trade-offs

Select, los menús y el diálogo usan portales para evitar recortes dentro de otros componentes. Los controles interactivos conservan el foco visible, y el diálogo usa su título y descripción como nombre y descripción accesibles. La tabla se puede desplazar horizontalmente en anchos reducidos.

## Testing Strategy

- Probar la integración de campos con React Hook Form, el acceso por teclado y el mensaje de validación.
- Probar cancelación, ejecución única, éxito, error y reintento en ConfirmationDialog.
- Probar valores mixtos, estado vacío y acceso por teclado a un menú de acciones.
- Verificar typecheck, lint, tests, formato y OpenSpec.
