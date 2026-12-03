# Spec Delta

## ADDED Requirements

### Requirement: Copiar un plan desde el listado

La aplicación SHALL ofrecer «Copiar» en cada plan del listado P-04 cuando la sesión pueda crear planes, y MUST abrir el constructor del mismo alumno con el plan de origen seleccionado. Trazabilidad: HU 1 y RN-13.

#### Scenario: Acción de copia disponible

- **GIVEN** un profesor con `plan:crear` y un plan propio en el listado
- **WHEN** elige «Copiar»
- **THEN** llega al constructor del mismo alumno con el plan de origen indicado

#### Scenario: Sin permiso de alta

- **GIVEN** una sesión sin `plan:crear`
- **WHEN** observa el listado
- **THEN** «Copiar» no está disponible como acción

### Requirement: Precargar la estructura del plan de origen

El constructor SHALL cargar el detalle del plan de origen y precargar objetivo, movilidad, core, días con ejercicios, prescripciones semanales y comentario. La fecha de inicio MUST quedar vacía para que la persona elija un período nuevo. Trazabilidad: HU 1 y RN-13.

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

### Requirement: Guardar la copia como un alta nueva

La aplicación SHALL enviar la copia como un alta normal con `POST /api/planes`, sin enviar el identificador del plan de origen. La fecha elegida MUST validarse antes de enviar y el backend sigue siendo la autoridad de solapamiento, pertenencia y reglas del plan. Trazabilidad: HU 1, RN-09 y RN-13.

#### Scenario: Copia guardada

- **GIVEN** una estructura precargada y una fecha de inicio válida
- **WHEN** la persona guarda
- **THEN** se registra un plan nuevo con su propio número y el origen no se modifica

#### Scenario: Fecha faltante o solapada

- **GIVEN** una copia precargada
- **WHEN** la persona intenta guardar sin fecha o con un período solapado
- **THEN** la interfaz señala el problema y no presenta el alta como exitosa

### Requirement: Empezar desde cero si el origen no se puede cargar

Si el detalle del plan de origen falla o no está disponible, el constructor SHALL informarlo y ofrecer empezar desde cero sin perder el destinatario. Trazabilidad: HU 1.

#### Scenario: Origen no disponible

- **GIVEN** un constructor abierto con un plan de origen que no se puede cargar
- **WHEN** la carga falla
- **THEN** la pantalla informa el problema y ofrece «Empezar desde cero»
- **AND** al elegirla queda un formulario vacío para el mismo alumno
