# Proposal

## Why

En escritorio, la barra lateral ocupa espacio que puede aprovechar el contenido y corta visualmente el encabezado. El usuario necesita poder ajustar cuánto espacio dedica al menú.

## What Changes

- Extender el encabezado a todo el ancho en escritorio y ubicar la barra lateral debajo, al lado del contenido.
- Agregar un botón de ícono para contraer y expandir la barra. La versión contraída conserva un ícono por destino, el indicador de página activa y las etiquetas accesibles.
- Abrir la aplicación con la barra lateral desplegada. En móvil se usa la barra inferior.

## Capabilities

### New Capabilities

### Modified Capabilities

- `app-navigation` incorpora la presentación de la barra lateral contraíble a la navegación por experiencia (`DW-03` para los destinos existentes por rol).

## Impact

Afecta el encabezado, la barra lateral y el ancho disponible para el contenido autenticado. Usa los destinos que ya define el frontend a partir de la sesión. `GET /api/auth/me` sigue siendo la consulta existente de sesión. El cambio de presentación se realiza localmente y no requiere endpoints adicionales.

## Fuera de alcance

Cambios en la visibilidad de destinos por rol, la vista del historial de entrenamientos y los estados de comprobación de sesión.
