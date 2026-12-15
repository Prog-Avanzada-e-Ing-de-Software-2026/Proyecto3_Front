# Spec Delta

## Purpose

Define cómo el profesor consulta las observaciones de sus alumnos desde las cards del listado «Mis alumnos», mostrándolas solo cuando existen y bajo demanda en el diálogo de observaciones.

## ADDED Requirements

### Requirement: Control de observación solo con observaciones

Cada card de alumno en «Mis alumnos» SHALL mostrar un botón con la etiqueta «Ver observación» cuando el alumno tiene observaciones no vacías. Si el alumno no tiene observaciones o solo contiene espacios, la card MUST NOT mostrar el botón ni texto de observaciones. En estado inicial, la observación MUST permanecer oculta. Trazabilidad: HU 22; RN-10, RN-26 y RN-35.

#### Scenario: Alumno con observaciones

- **GIVEN** un profesor con un alumno asignado que tiene observaciones registradas
- **WHEN** abre «Mis alumnos»
- **THEN** la card del alumno muestra el botón «Ver observación»
- **AND** el texto de la observación no se muestra hasta abrir el botón

#### Scenario: Alumno sin observaciones

- **GIVEN** un profesor con un alumno asignado sin observaciones o con observaciones vacías
- **WHEN** abre «Mis alumnos»
- **THEN** la card del alumno no muestra el botón «Ver observación»
- **AND** no muestra texto de observaciones

### Requirement: Abrir el diálogo de observaciones

Al activar «Ver observación», el sistema SHALL abrir el mismo diálogo modal de observaciones que usa la nómina de alumnos, con el título «Observaciones de <alumno>» y el texto completo de la observación, con scroll interno si excede la altura visible. La card MUST conservar su altura. El diálogo MUST cerrarse con su botón «Cerrar» o con `Escape`, devolviendo el foco al botón que lo abrió. Trazabilidad: HU 22; RN-26 y RN-35.

#### Scenario: Abrir la observación extensa

- **GIVEN** una card de alumno con una observación extensa
- **WHEN** el profesor activa «Ver observación»
- **THEN** se abre el diálogo modal «Observaciones de <alumno>» con la observación completa
- **AND** la altura de la card no cambia

#### Scenario: Cerrar el diálogo

- **GIVEN** el diálogo de observaciones abierto desde una card de «Mis alumnos»
- **WHEN** el profesor pulsa «Cerrar» o `Escape`
- **THEN** el diálogo se cierra
- **AND** el foco vuelve al botón «Ver observación» de la card

### Requirement: Accesibilidad del botón y el diálogo

El botón SHALL ser operable por teclado y exponer que abre un diálogo con `aria-haspopup="dialog"`. El diálogo SHALL tener el título accesible «Observaciones de <alumno>». Trazabilidad: HU 22.

#### Scenario: Apertura por teclado y nombre accesible

- **GIVEN** una card de alumno con observaciones
- **WHEN** el profesor enfoca y activa «Ver observación» con el teclado
- **THEN** el botón se anuncia como un control que abre un diálogo
- **AND** el diálogo se anuncia con el nombre «Observaciones de <alumno>»
