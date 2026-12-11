# Spec Delta

## Purpose

Permitir que un profesor elimine un plan de un alumno asignado con confirmación, sin afectar el historial de entrenamientos.

## ADDED Requirements

### Requirement: Eliminar un plan con confirmación

La aplicación SHALL ofrecer «Eliminar» en el detalle del plan dentro de la vista exclusiva del profesor cuando el alumno esté activo, sin una comprobación de permiso adicional en el frontend. MUST pedir confirmación antes de eliminar y MUST informar el resultado (HU 7 y RN-15). La autorización efectiva MUST permanecer en el backend.

#### Scenario: Acción visible para el profesor
- **Given** un profesor en la ficha de un alumno activo
- **When** abre el detalle de un plan
- **Then** ve la acción «Eliminar»

#### Scenario: Confirmación y éxito
- **Given** un plan sin entrenamientos
- **When** el profesor elige «Eliminar» y confirma
- **Then** la aplicación llama a `DELETE /api/planes/:planId`
- **And** muestra «El plan fue eliminado correctamente»
- **And** vuelve al historial y actualiza la lista

#### Scenario: Cancelar
- **Given** el diálogo de confirmación abierto
- **When** el profesor cancela
- **Then** no se llama a la API y el plan permanece

#### Scenario: Plan con entrenamientos
- **Given** que la API responde `409 PLAN_CON_ENTRENAMIENTOS`
- **When** el profesor confirma la eliminación
- **Then** muestra «No se pudo eliminar. El plan tiene entrenamientos asociados.»

#### Scenario: Detalle compartido de solo lectura
- **Given** un alumno que consulta su propio plan
- **When** abre el detalle del plan
- **Then** no ve la acción «Eliminar»

### Requirement: Ocultar la acción en una ficha inactiva

La aplicación MUST ocultar «Eliminar» cuando el alumno está inactivo, en línea con la ficha de solo lectura (HU 7).

#### Scenario: Alumno inactivo
- **Given** un plan de un alumno inactivo
- **When** el profesor abre su detalle
- **Then** no ve la acción «Eliminar»

### Requirement: Operar la eliminación con accesibilidad y en ambos tamaños

La aplicación SHALL usar botones y diálogos accesibles, foco visible y navegación por teclado, y MUST ser legible y utilizable en móvil y escritorio (HU 7).

#### Scenario: Navegación por teclado
- **Given** una persona que usa solo el teclado
- **When** recorre el detalle y el diálogo
- **Then** puede llegar a «Eliminar», confirmar y cancelar

#### Scenario: Vista móvil y de escritorio
- **Given** una persona en un teléfono o en un escritorio
- **When** recorre el detalle y el diálogo
- **Then** los controles siguen siendo legibles y utilizables
