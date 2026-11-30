# Design

## Context

El contrato compartido contempla `page` desde 1, `limit` inicial de 10 y máximo de 100. `Page<T>` devuelve `items`, `page`, `limit` y `totalPages`.

## Goals / Non-Goals

Reutilizar estado de interfaz y controles con los componentes de HercFit. Cada listado conserva la responsabilidad de consultar y presentar sus propios datos.

## Decisions

- Importar `usePagination` desde `src/components/pagination/usePagination.ts` mediante una ruta relativa. Usar `usePagination(initialLimit?)` con `10` por defecto. Expone `page`, `limit`, `goToPage`, `changeLimit` y `resetPagination`. Cambiar el límite vuelve a página 1. Reiniciar conserva el límite actual. Evitar el estado duplicado `skip` y el total de entidades, que no forma parte del contrato.
- Importar `Pagination` desde `src/components/pagination/Pagination.tsx`. Recibe `page`, `totalPages` y `onPageChange`. La prop opcional `pageSize` agrupa el límite actual, sus opciones y `onLimitChange`. El control usa botones nativos, etiquetas en español y foco visible. En carga, la pantalla puede deshabilitar transitoriamente los controles.
- Cada página llama al hook, incluye sus valores en la clave de TanStack Query y los pasa al service como parámetros. `totalPages` proviene de la respuesta. Si cambian los filtros, la página llama a `resetPagination`. `pagination.types.ts` y el ejemplo de integración están junto al hook y al control en `src/components/pagination/`. Sin rutas, servicios ni endpoints propios.

## Risks / Trade-offs

El estado local se pierde al volver a montar la pantalla. Si una feature necesita restauración por URL, podrá controlar los parámetros desde la URL y reutilizar el mismo componente visual. Verificar límites, teclado, estados vacío y deshabilitado y reinicio sin exponer accesos a páginas inexistentes.
