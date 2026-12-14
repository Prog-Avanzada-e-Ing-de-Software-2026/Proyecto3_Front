# Proposal: remove-catalogo-navigation

## Why

La navegación de Administrador ofrece hoy un destino **Catálogo** que solo muestra una pantalla provisoria: las secciones de Ejercicios, Categorías, Materiales, Unidades y Objetivos todavía no se implementan. Exponer una entrada que no lleva a una capacidad real confunde y anticipa un alcance que el equipo decidió no implementar ahora.

## What Changes

- Quitar el destino **Catálogo** del menú del rol Administrador.
- Quitar la ruta `/catalogo` generada a partir de ese destino; el acceso directo por URL vuelve a Inicio, igual que cualquier ruta no registrada.
- Actualizar la documentación de navegación para reflejar que Catálogo ya no es un destino.
- Ajustar las pruebas de navegación para cubrir que Administrador no ve el enlace y que el acceso directo redirige a Inicio.

### Fuera de alcance

- Implementar las secciones de Catálogo (Ejercicios, Categorías, Materiales, Unidades u Objetivos).
- Cambiar el resto de destinos, rutas, permisos, orden o visibilidad de los roles Alumno, Profesor o Administrador.
- Cambios de backend, contratos HTTP, permisos de autorización o reglas de negocio.
- Eliminar la búsqueda de ejercicios del catálogo que usan los flujos de plan y entrenamiento: esa funcionalidad sigue vigente.

## Capabilities

### New Capabilities

- `navegacion-por-rol`: destinos visibles y accesibles por rol, incluida la ausencia de Catálogo para Administrador.

### Modified Capabilities

Ninguna: `openspec/specs/` no contiene capacidades archivadas; el cambio introduce el requisito observable de navegación.

## Impact

- **Código:** `src/app/routes/navigation.ts` y las vistas que consumen el catálogo de destinos (`Navbar`, `HomeRoute`, router).
- **Rutas:** desaparece `/catalogo`; el resto no cambia.
- **Contratos y API:** sin cambios.
- **Dependencias:** ninguna.
- **Documentación:** `docs/navegacion.md` y la referencia de iconografía de `docs/agreements/buenas_practicas.md` dejan de listar Catálogo como destino.
- **Pruebas:** se ajustan las pruebas de navegación existentes y se agrega la verificación del acceso directo para Administrador.
