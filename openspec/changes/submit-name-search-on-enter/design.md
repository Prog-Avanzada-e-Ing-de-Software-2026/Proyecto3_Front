# Design

## Context

En `/alumnos`, `/profesores` y `/mis-alumnos`, el campo de nombre hoy alimenta directamente el hook de consulta. `ProfesorSelector` repite el mismo patrón en el alta de Alumno y en el diálogo de asignación. `EjercicioSelector` ya separa la edición del término confirmado.

## Goals / Non-Goals

Aplicar el criterio de las historias de usuario del backend a los cuatro buscadores de personas, con foco en la confirmación por teclado y la conservación de la consulta mientras se edita.

## Decisions

- Mantener el texto en edición y el nombre aplicado como estado local. `AlumnosPage` coordina ambos valores con `AlumnosFilters`. `ProfesoresPage`, `MisAlumnosPage` y `ProfesorSelector` ya coordinan sus campos, filtros y paginación. Al pulsar Enter, aplicar el valor recortado y reiniciar la página en el mismo evento. Al limpiar desde una acción existente, sincronizar ambos valores con el alcance de esa acción.
- Manejar Enter sobre el campo de búsqueda. En `ProfesorSelector` se debe prevenir el envío implícito del formulario anfitrión. Un formulario interno produciría anidamiento en el alta. Usar la acción de búsqueda del teclado virtual cuando esté disponible mediante `enterKeyHint`.
- Conservar en TanStack Query el estado remoto y alimentar `useAlumnosNomina`, `useProfesores` y `useAlumnosAsignados` con el nombre aplicado. Los services y los contratos HTTP ya reciben ese nombre como filtro opcional. Un debounce seguiría ejecutando búsquedas sin confirmación.

## Risks / Trade-offs

- Si el usuario cambia otro filtro mientras hay texto pendiente, la consulta debe usar el nombre aplicado. Las pruebas deben cubrir este caso con paginación y una búsqueda vacía.
- Un Enter en la búsqueda de Profesor podría enviar o confirmar la operación externa. Las pruebas deben comprobar la consulta del listado, la ausencia de mutaciones y la conservación del Profesor y los valores de alta o asignación.
- Mantener las etiquetas, el foco visible, los estados de carga, error y vacío y el acceso por teclado. Probar el recorrido en escritorio y la acción de búsqueda del teclado en móvil.

## Verificación

Extender `profesores.integration.test.tsx`, `MisAlumnosPage.test.tsx` y la cobertura de Alumnos y del selector en sus flujos de alta y asignación. Usar el cliente HTTP simulado para observar el nombre, la página y los filtros enviados. Verificar también la búsqueda con Enter tras vaciar el campo.
