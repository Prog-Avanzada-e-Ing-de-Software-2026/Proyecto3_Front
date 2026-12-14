# Design: remove-catalogo-navigation

## Context

See `proposal.md` — Why. `navigationByRole` en `src/app/routes/navigation.ts` es la única fuente del menú de cada rol: `Navbar`, `HomeRoute` y el router de `App.tsx` leen esa lista. La ruta `/catalogo` existe solo porque figura como destino de Administrador y renderiza `PlaceholderPage`.

## Goals / Non-Goals

**Goals:**

- Retirar el destino y la ruta de Catálogo con un único cambio en la fuente compartida.
- Conservar el resto de la navegación y el comportamiento de rutas desconocidas.
- Mantener documentación y pruebas coherentes.

**Non-Goals:**

- Implementar las secciones de Catálogo ni cambiar su contrato futuro.
- Alterar permisos, roles o autorización del backend.
- Reorganizar `App.tsx` o extraer rutas.

## Decisions

### Quitar el destino de `navigationByRole`

El destino se elimina de la lista de Administrador y se retira el import de `LibraryBig`. Como el menú, los accesos de Inicio y las rutas se derivan de esa lista, no hace falta tocar `Navbar`, `HomePage` ni el router.

- **Por qué:** una sola fuente de verdad evita que el enlace y la ruta queden desincronizados.
- **Alternativa descartada:** ocultar solo el enlace en `Navbar` y conservar la ruta (el acceso directo seguiría mostrando una pantalla pendiente).
- **Alternativa descartada:** mantener la ruta y reemplazar la pantalla por un aviso de no disponible (el pedido es quitar la navegación, no reemplazarla).

### Dejar que la ruta caiga en el comodín

Al no registrar `/catalogo`, el comodín `*` de `App.tsx` redirige a `/`, que es el comportamiento existente para rutas desconocidas.

- **Por qué:** no se agrega lógica nueva ni una ruta de redirección específica.
- **Riesgo:** una URL guardada redirige en silencio; es el mismo comportamiento que ya tienen las rutas inexistentes.

### Actualizar documentación y pruebas

Se elimina Catálogo de `docs/navegacion.md` y de la fila de iconografía de `buenas_practicas.md`. En `App.test.tsx` se conserva el caso de Profesor y se agrega la verificación de Administrador y del acceso directo.

- **Por qué:** la documentación describe el layout vigente y las pruebas deben demostrar el comportamiento observable nuevo.
- **Alternativa descartada:** dejar la documentación como «previsto»; contradiría la decisión de no implementarlo ahora.

## Rutas, componentes y hooks afectados

- `src/app/routes/navigation.ts`: destino de Administrador.
- `src/App.tsx`: sin cambios; el router deriva las rutas del catálogo.
- `src/app/layouts/Navbar.tsx` y `src/features/inicio/pages/HomePage.tsx`: sin cambios; consumen el catálogo.
- `src/App.test.tsx`: cobertura del comportamiento nuevo.
- `docs/navegacion.md` y `docs/agreements/buenas_practicas.md`: documentación.
- **Hooks, services y API:** sin cambios.

## Riesgos / Trade-offs

- **[Enlaces guardados a `/catalogo`]** → Redirigen a Inicio; no se muestra contenido pendiente. Es el comportamiento esperado para una ruta retirada.
- **[Documentación desactualizada]** → Se actualizan las dos referencias en el mismo cambio.
- **[Prueba de Profesor existente]** → Sigue siendo válida y se complementa con el caso de Administrador; no se elimina ninguna aserción funcional.

## Estrategia de pruebas

- Automatizada: `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn build` y `yarn test`.
- Manual: iniciar sesión como Administrador, comprobar que no aparece Catálogo en la barra ni en Inicio y que `/catalogo` redirige a Inicio; confirmar que Alumnos y Profesores siguen disponibles.

## Open Questions

Ninguna: la decisión de no implementar Catálogo ahora está tomada por el usuario.
