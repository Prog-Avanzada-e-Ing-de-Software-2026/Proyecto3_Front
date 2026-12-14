# Spec Delta

## Purpose

Permitir que las pantallas que necesitan elegir un ejercicio consulten y seleccionen ejercicios vigentes del catálogo.

## ADDED Requirements

### Requirement: Buscar y seleccionar un ejercicio vigente

El selector SHALL permitir buscar por nombre y seleccionar un ejercicio vigente. Los resultados estarán ordenados por nombre ascendente y paginados inicialmente de a 10. Trazabilidad: consulta de HU 26 y selección de HU 10.

#### Scenario: Abrir o escribir sin enviar

- **GIVEN** que la persona abre el selector por primera vez
- **WHEN** todavía no envió un nombre con contenido
- **THEN** se pide escribir el nombre y se espera sin consultar ejercicios, aunque la persona esté escribiendo

#### Scenario: Buscar por nombre

- **GIVEN** que la persona escribió un nombre con contenido
- **WHEN** lo confirma con Enter o Buscar
- **THEN** se informa la carga y después se muestran hasta 10 coincidencias por página
- **AND** cada resultado muestra identificador, nombre, categoría y unidad, con acceso a material, descripción y foto cuando existan

#### Scenario: Cambiar el tamaño de los resultados

- **GIVEN** una búsqueda por nombre con resultados
- **WHEN** la persona elige 5, 10, 25 o 50 filas por página
- **THEN** la búsqueda conserva sus filtros y vuelve a la primera página con el tamaño elegido

#### Scenario: Vacío o error

- **GIVEN** una búsqueda enviada
- **WHEN** no hay coincidencias o falla la consulta
- **THEN** se informa el estado correspondiente y se permite editar la búsqueda o reintentar si falló

#### Scenario: Disponibilidad del filtro de categoría

- **GIVEN** que las opciones de categoría están disponibles bajo un contrato aprobado
- **WHEN** se aplica una categoría a una búsqueda por nombre
- **THEN** la búsqueda regresa a la primera página con el filtro aplicado
- **AND** mientras no exista ese contrato el selector indica que el filtro de categoría no está disponible y permite buscar por nombre
