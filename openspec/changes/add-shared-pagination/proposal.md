# Proposal

## Why

Los listados paginados necesitan una interacción uniforme y una forma clara de mantener sus parámetros de consulta.

## What Changes

- Incorporar un hook compartido para gestionar `page` y `limit`.
- Incorporar un control visual reutilizable para avanzar, retroceder y cambiar el tamaño de página.
- Documentar las importaciones y el flujo con una query de ejemplo.

## Capabilities

### New Capabilities

- `paginated-list-navigation` — navegación entre páginas de resultados y ajuste del tamaño de página.

### Modified Capabilities

## Impact

El control recibe la cantidad de páginas del resultado existente `Page<T>`. El cambio no consume endpoints nuevos. Cada listado integra el hook con su servicio y conserva sus filtros propios.

## Fuera de alcance

Integrar pantallas de negocio concretas, cambiar URLs, implementar una tabla genérica o ampliar la respuesta del backend.
