# Spec Delta

## ADDED Requirements

### Requirement: Navegar resultados paginados

Un listado paginado SHALL identificar la página actual y ofrecer acceso a las páginas anterior y siguiente cuando existan.

#### Scenario: Consultar otra página

- **GIVEN** un listado con varias páginas de resultados
- **WHEN** la persona activa «Anterior» o «Siguiente»
- **THEN** el listado consulta la página indicada y actualiza el indicador al mostrar los resultados

#### Scenario: Límite de navegación

- **GIVEN** que la persona está en la primera o última página
- **WHEN** se muestran los controles
- **THEN** la acción que excedería el límite aparece deshabilitada

#### Scenario: Sin resultados

- **GIVEN** un listado sin resultados
- **WHEN** finaliza la consulta
- **THEN** el listado muestra su estado vacío y no presenta navegación a páginas inexistentes

### Requirement: Cambiar el tamaño y reiniciar el listado

Un listado paginado SHALL volver a la primera página cuando la persona cambie la cantidad de filas o aplique un filtro nuevo.

#### Scenario: Seleccionar otro tamaño

- **GIVEN** que el listado ofrece un selector de cantidad de filas
- **WHEN** la persona cambia la cantidad mientras está en una página posterior
- **THEN** el listado consulta la primera página con la cantidad seleccionada
