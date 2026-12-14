# Spec Delta

## MODIFIED Requirements

### Requirement: Precargar la estructura del plan de origen

El constructor SHALL cargar el detalle del plan de origen y precargar objetivo, movilidad, core, días con ejercicios, prescripciones semanales y comentario. La fecha de inicio MUST quedar vacía para que la persona elija un período nuevo. El alumno destinatario MUST conservarse: copiar un plan de otro alumno SHALL mantener el alumno seleccionado actualmente en el constructor y el alta MUST enviarse para ese alumno. Trazabilidad: HU 1 y RN-13.

#### Scenario: Estructura precargada

- **GIVEN** un plan de origen con movilidad, core, dos días y cuatro prescripciones
- **WHEN** se abre el constructor para copiarlo
- **THEN** el formulario muestra esos bloques, días y semanas
- **AND** muestra «Copiar de» con el número y objetivo del origen
- **AND** la fecha de inicio no está precargada

#### Scenario: Origen con comentario

- **GIVEN** un plan de origen con comentario
- **WHEN** se copia
- **THEN** el comentario se precarga y puede editarse

#### Scenario: Copiar un plan de otro alumno

- **GIVEN** un constructor abierto para un alumno seleccionado y un plan de origen creado para otro alumno
- **WHEN** el profesor elige ese plan en «Copiar de»
- **THEN** el formulario precarga la estructura del origen y conserva el alumno seleccionado
- **AND** al guardar, el alta se envía para el alumno seleccionado y no para el alumno del plan de origen
