# Tasks

## 1. Listados de personas

- [x] 1.1 Escribir primero la prueba de «Filtros y paginación de la nómina». Implementar la confirmación con Enter en Alumnos y verificar que escribir conserva página y resultados, que confirmar vuelve a la primera página y que confirmar vacío quita solo el nombre. Probar también «Limpiar filtros».
- [x] 1.2 Actualizar primero la prueba de «Consultar la nómina». Aplicar el mismo comportamiento en Profesores y verificar que la consulta confirmada conserva el filtro de estado y el tamaño, e informa cero coincidencias cuando corresponda.
- [x] 1.3 Actualizar primero la prueba de «Elegir un alumno asignado». Aplicar la confirmación en Mis alumnos y verificar que «Mostrar inactivos» conserva su valor y que el listado utiliza el último nombre confirmado hasta el siguiente Enter.

## 2. Selector de Profesor activo

- [x] 2.1 Escribir primero las pruebas de «Confirmar por teclado la búsqueda de Profesor activo». Implementar la confirmación en el selector compartido y verificar que la consulta conserva la selección, la restricción a Profesores activos y el tamaño de página.
- [x] 2.2 Verificar el requisito de búsqueda de Profesor activo en los flujos «Nuevo alumno» y «Asignar profesor» o «Reasignar profesor». Comprobar que pulsar Enter inicia la búsqueda y mantiene los datos, sin envío de alta ni confirmación de asignación.

## 3. Verificación integrada

- [x] 3.1 Recorrer los cuatro buscadores por teclado en escritorio y en móvil, con estados de carga, error y vacío. Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate submit-name-search-on-enter --strict`.

## Workflow follow-up

- Consolidar `manage-alumnos`, `manage-profesores` y `add-plan-builder` antes de archivar el delta.
