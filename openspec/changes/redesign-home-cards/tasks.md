# Tasks

## 1. Metadatos de destinos

- [x] 1.1 Agregar `description?: string` a `Destination` y completar la descripción de cada destino vigente en `navigation.ts`; verificar con `yarn typecheck` que `Navbar`, el router y `HomeRoute` siguen compilando.
- [x] 1.2 Confirmar que `/` no recibe descripción y que un destino sin descripción no se oculta; verificar el flujo de `getVisibleDestinations`.

## 2. Componente de tarjeta

- [x] 2.1 Crear `src/features/inicio/components/HomeNavigationCard.tsx` con un único `Link`, icono decorativo, título, descripción, flecha responsive y estados hover/focus/motion-safe; verificar que el markup no contiene controles anidados.
- [x] 2.2 Verificar la clase de fondo hover con `color-mix` en el CSS compilado y ajustar si no se genera; comprobar que la base `surface` se conserva.

## 3. Página de Inicio

- [x] 3.1 Actualizar `HomePage.tsx` con el encabezado, el texto secundario, la grilla de dos columnas desde `sm` y las tarjetas; verificar que el estado vacío conserva «No hay secciones disponibles.».
- [x] 3.2 Comprobar que los destinos, etiquetas, iconos, orden y filtros por rol coinciden con el comportamiento anterior en Alumno, Profesor y Administrador.

## 4. Verificación de integración

- [x] 4.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn build` y `yarn test`; registrar cada resultado real.
- [ ] 4.2 Ejecutar la verificación manual de Inicio en escritorio y móvil, hover, foco, teclado y movimiento reducido; registrar qué se ejecutó y qué quedó pendiente.
- [x] 4.3 Validar con `openspec validate redesign-home-cards --strict` y revisar el diff completo.

## Workflow follow-up

- Commit sugerido: `style(inicio): redesign home navigation cards` con `Refs: openspec/changes/redesign-home-cards`.
- No hacer push, abrir PR ni archivar sin autorización explícita.
