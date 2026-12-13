# Proposal: redesign-home-cards

## Why

Hoy Inicio muestra los destinos como una lista simple de enlaces con icono y texto. El equipo aprobó una mejora exclusivamente visual que convierta cada destino en una tarjeta de acceso clara, con icono destacado, título, descripción breve y una flecha que indique navegación, manteniendo la misma identidad en los tres roles. El MVP ya está desplegado y el rediseño no debe alterar su comportamiento.

## What Changes

- Reemplazar la lista de enlaces de Inicio por tarjetas de navegación con icono destacado, título, descripción y flecha.
- En escritorio y tablet (`sm` en adelante): dos columnas, tarjetas de altura uniforme por fila, icono de 48 px y flecha `ArrowUpRight` arriba a la derecha.
- En móvil: una columna con tarjeta horizontal compacta, icono de 44 px y `ChevronRight`.
- Aplicar el mismo diseño a Alumno, Profesor y Administrador; no hay variante especial por rol.
- Incorporar el texto secundario «¿Qué querés hacer hoy?» debajo del título `Inicio`.
- Extender el catálogo de destinos con una descripción opcional para los accesos de Inicio, sin duplicar destinos, iconos, permisos ni orden.
- Mantener el estado vacío «No hay secciones disponibles.» y todos los destinos, rutas y filtros vigentes.

### Fuera de alcance

- Cambios funcionales: rutas, permisos, guards, autenticación, consultas, mutaciones o reglas de negocio.
- Nuevos destinos, enlaces, datos ficticios, estadísticas o contenido de backend.
- Modificar el sidebar, la barra móvil, el encabezado global o los estilos de `Card`, `Button` u otros componentes compartidos.
- Variantes por rol, tarjetas hero, fondos de icono sobredimensionados o animaciones permanentes.
- Nuevas dependencias, CSS global si las utilidades de Tailwind alcanzan, o pruebas automatizadas nuevas por una mejora estética.

## Capabilities

### New Capabilities

- `inicio-accesos`: presentación de los accesos de Inicio como tarjetas de navegación consistentes, responsivas y accesibles.

### Modified Capabilities

Ninguna: la navegación y los destinos no cambian; el cambio es de presentación.

## Impact

- **Código:** `src/features/inicio/pages/HomePage.tsx`, nuevo `src/features/inicio/components/HomeNavigationCard.tsx` y `src/app/routes/navigation.ts` (metadato de descripción).
- **Rutas y permisos:** sin cambios; `HomeRoute`, `getVisibleDestinations` y los guards se mantienen.
- **Contratos y API:** sin cambios.
- **Dependencias:** ninguna; se reutilizan `react-router`, `lucide-react` y los tokens de `src/index.css`.
- **Accesibilidad:** cada tarjeta es un único enlace nativo con nombre accesible proveniente del texto visible; iconos decorativos; foco visible y respeto por `prefers-reduced-motion`.
- **Pruebas:** se ejecuta la suite existente; solo se adapta un selector si dependiera del markup anterior.
