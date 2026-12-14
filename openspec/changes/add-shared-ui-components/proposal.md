# Proposal

## Why

HercFit necesita controles y patrones visuales comunes para formularios, confirmaciones y listados. Las pantallas podrán componerlos con sus propios datos y acciones.

## What Changes

- Incorporar Field, Textarea, Select y Checkbox desde shadcn/ui.
- Incorporar AlertDialog y una confirmación reutilizable para ejecutar una acción explícita y mostrar un error si falla.
- Incorporar Table, DropdownMenu, Badge, Alert, EmptyState y Card con el tema de HercFit.
- Incluir ejemplos comentados en los componentes.

## Capabilities

### New Capabilities

- `shared-ui-patterns` — presentación accesible de formularios, decisiones y resultados en pantallas de HercFit.

### Modified Capabilities

## Impact

Afecta `src/components/ui/` y agrega las dependencias de las primitivas interactivas de Radix. Reutiliza los colores, Button y la función de clases existentes. Los componentes no consumen endpoints ni introducen reglas de negocio.

## Fuera de alcance

Integración en pantallas, Skeleton, Tabs, ordenamiento, filtros, cambios de paginación y esquemas de validación de negocio.
