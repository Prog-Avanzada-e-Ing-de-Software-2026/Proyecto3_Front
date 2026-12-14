# Design

## Context

`AppLayout` compone el encabezado y el contenido privado. `Navbar` reutiliza los destinos por rol en escritorio y móvil.

## Decisions

1. Hacer que el encabezado ocupe las dos columnas en escritorio. Colocar barra y contenido en la segunda fila y cambiar el ancho de la columna lateral con estado de interfaz en `AppLayout`. Mantener una única navegación en el DOM para conservar foco, orden de tabulación y estado activo al alternar.
2. Usar los íconos de Lucide ya disponibles. El botón de escritorio conserva un nombre accesible y comunica si el menú está expandido. Los enlaces reducidos mantienen su nombre y muestran la etiqueta al pasar el mouse o enfocar. El catálogo de destinos define los íconos junto con sus etiquetas para mantener una correspondencia por destino.
3. Inicializar la barra desplegada al montar el layout y mantener el estado en memoria durante la visita. Así, cada apertura ofrece el menú con los nombres visibles. La barra inferior muestra sus nombres en ambos estados mediante el diseño responsive.

## Risks / Trade-offs

- Verificar que las etiquetas del modo reducido tengan contraste y espacio junto a la barra, especialmente en la opción larga del Profesor.
- Cubrir los estados del botón, los enlaces accesibles, el destino activo y la reapertura con la barra desplegada mediante pruebas de integración. Comprobar ancho, orden visual y visibilidad del botón en escritorio y móvil.
- Los proveedores, los hooks de datos y los contratos HTTP existentes siguen siendo los mismos. No se montan consultas adicionales.
- Para archivar este delta, el requisito de `add-app-layout` debe existir en el spec principal de `app-navigation`.
