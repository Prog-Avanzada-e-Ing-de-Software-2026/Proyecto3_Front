# Tasks

## 1. Retirar el destino

- [x] 1.1 Eliminar el destino Catálogo de `navigationByRole` y retirar el import de `LibraryBig`; verificar con `yarn typecheck` que no quedan referencias sin uso.
- [x] 1.2 Verificar que `Navbar`, `HomeRoute` y el router dejan de mostrar Catálogo sin cambios adicionales; comprobar que `/catalogo` cae en el comodín y redirige a Inicio.

## 2. Documentación y pruebas

- [x] 2.1 Quitar Catálogo de la tabla de destinos de Administrador en `docs/navegacion.md` y de la fila de iconografía de `docs/agreements/buenas_practicas.md`; verificar `yarn format:check`.
- [x] 2.2 Agregar en `src/App.test.tsx` el caso de Administrador sin enlace Catálogo y acceso directo a Inicio; verificar que la prueba falla con el destino presente y pasa al retirarlo.
- [x] 2.3 Actualizar la excepción de Catálogo en el cambio `standardize-ui-iconography` para que su design y tareas no describan un destino inexistente.

## 3. Verificación de integración

- [x] 3.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn build` y `yarn test`; registrar cada resultado real.
- [x] 3.2 Validar con `openspec validate remove-catalogo-navigation --strict` y revisar el diff completo.

## Workflow follow-up

- Commit sugerido: `feat(navigation): remove Catálogo destination from Administrador`.
- No hacer push, abrir PR ni archivar sin autorización explícita.
