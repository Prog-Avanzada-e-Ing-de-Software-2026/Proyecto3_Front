# Spec Delta

## Purpose

Permitir que un profesor elimine un plan de un alumno asignado con confirmación, sin afectar el historial de entrenamientos.

## ADDED Requirements

### Requirement: Eliminar un plan con confirmación

La aplicación SHALL ofrecer «Eliminar» en el detalle del plan a una sesión con `plan:eliminar`. MUST pedir confirmación antes de eliminar y MUST informar el resultado. Trazabilidad: HU 7, RN-15.

#### Scenario: Acción visible para el profesor
- **GIVEN** un profesor con `plan:eliminar`
- **WHEN** abre el detalle de un plan
- **THEN** ve la acción «Eliminar»

#### Scenario: Confirmación y éxito
- **GIVEN** un plan sin entrenamientos
- **WHEN** el profesor elige «Eliminar» y confirma
- **THEN** la aplicación llama a `DELETE /api/planes/:planId`
- **AND** muestra «El plan fue eliminado correctamente»
- **AND** vuelve al historial y actualiza la lista

#### Scenario: Cancelar
- **GIVEN** el diálogo de confirmación abierto
- **WHEN** el profesor cancela
- **THEN** no se llama a la API y el plan permanece

#### Scenario: Plan con entrenamientos
- **GIVEN** que la API responde `409 PLAN_CON_ENTRENAMIENTOS`
- **WHEN** el profesor confirma la eliminación
- **THEN** muestra «No se pudo eliminar. El plan tiene entrenamientos asociados.»

#### Scenario: Sin permiso
- **GIVEN** una sesión sin `plan:eliminar`
- **WHEN** abre el detalle del plan
- **THEN** no ve la acción «Eliminar»

### Requirement: Ocultar la acción en una ficha inactiva

La aplicación MUST ocultar «Eliminar» cuando el alumno está inactivo, en línea con la ficha de solo lectura. Trazabilidad: HU 7.

#### Scenario: Alumno inactivo
- **GIVEN** un plan de un alumno inactivo
- **WHEN** el profesor abre su detalle
- **THEN** no ve la acción «Eliminar»

### Requirement: Operar la eliminación con accesibilidad y en ambos tamaños

La aplicación SHALL usar botones y diálogos accesibles, foco visible y navegación por teclado, y MUST ser legible y utilizable en móvil y escritorio. Trazabilidad: HU 7.

#### Scenario: Navegación por teclado
- **GIVEN** una persona que usa solo el teclado
- **WHEN** recorre el detalle y el diálogo
- **THEN** puede llegar a «Eliminar», confirmar y cancelar

#### Scenario: Vista móvil y de escritorio
- **GIVEN** una persona en un teléfono o en un escritorio
- **WHEN** recorre el detalle y el diálogo
- **THEN** los controles siguen siendo legibles y utilizables
