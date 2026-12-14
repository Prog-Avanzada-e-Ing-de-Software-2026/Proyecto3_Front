# Spec Delta

## Purpose

Define cómo se presentan la configuración y el editor de prescripción semanal del constructor de plan para que sus valores sean legibles en móvil y escritorio, conservando el comportamiento y la validación de HU 1 y RN-01 a RN-07.

## ADDED Requirements

### Requirement: Configuración en barra horizontal

En el constructor de plan, la sección «Configuración» SHALL mostrarse como una barra horizontal de ancho completo arriba de la sección de ejercicios. Sus campos MUST distribuirse en grilla adaptable: varias columnas en escritorio y hasta dos columnas en móvil.

#### Scenario: Constructor en escritorio

- **GIVEN** un profesor con el constructor de plan abierto en escritorio
- **WHEN** la pantalla se renderiza
- **THEN** «Configuración» aparece a lo ancho del formulario, encima de los bloques de movilidad, core y días de fuerza
- **AND** sus campos se acomodan horizontalmente en lugar de una columna lateral

#### Scenario: Constructor en móvil

- **GIVEN** un profesor con el constructor de plan abierto en móvil
- **WHEN** recorre el formulario
- **THEN** «Configuración» aparece primero, con sus campos apilados en hasta dos columnas legibles
- **AND** los ejercicios se muestran debajo

### Requirement: Una fila legible por semana

La sección «Prescripción semanal» SHALL mostrarse debajo de la sección de ejercicios y presentar una fila por cada semana del plan, identificada con «Semana N» en orden creciente. En cada fila, los cuatro campos Series, Cantidad, RIR y Descanso (s) MUST acomodarse horizontalmente a lo ancho de la fila, cada uno con etiqueta visible y un input numérico editable.

#### Scenario: Semanas de la prescripción

- **GIVEN** un plan de seis semanas
- **WHEN** se muestra la prescripción semanal
- **THEN** aparecen seis filas identificadas desde «Semana 1» hasta «Semana 6»
- **AND** cada fila muestra los cuatro campos con sus valores actuales a lo ancho

#### Scenario: Acomodo adaptable

- **GIVEN** el constructor abierto en un ancho de escritorio
- **WHEN** se muestran las filas de semana
- **THEN** la etiqueta de semana y los cuatro campos comparten la misma fila
- **AND** en pantallas angostas los cuatro campos se distribuyen en dos columnas dentro de la fila

### Requirement: Conservar el comportamiento del formulario

La configuración y la prescripción semanal SHALL conservar los nombres de campo, la edición de valores, la validación y los mensajes de error existentes. Cada input de prescripción MUST mantener su nombre accesible descriptivo (`Series de la semana N`, `Cantidad objetivo de la semana N`, `RIR de la semana N`, `Descanso de la semana N`) y MUST marcar `aria-invalid` cuando corresponde.

#### Scenario: Editar valores y enviar

- **GIVEN** una prescripción semanal válida
- **WHEN** el profesor modifica series, cantidad objetivo, RIR o descanso y envía el plan
- **THEN** el plan se envía con los valores editados

#### Scenario: Valor inválido

- **GIVEN** el profesor ingresa un valor fuera de rango en un campo de una semana
- **WHEN** intenta enviar el plan
- **THEN** la fila de esa semana muestra el mensaje de validación del campo
- **AND** el campo queda marcado como inválido para lectores de pantalla
