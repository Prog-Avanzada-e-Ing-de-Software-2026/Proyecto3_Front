# Especificación delta: Formato de fechas en formularios

## ADDED Requirements

### Requirement: Mostrar fechas de calendario como dd/mm/yyyy

Los formularios de plan, alumno y profesor SHALL mostrar las fechas de calendario (Fecha desde, Fecha hasta y Fecha de nacimiento) en un campo de texto con formato `dd/mm/aaaa`. Al hacer clic sobre un campo editable MUST abrirse el calendario del navegador sin un botón adicional (HU 1, HU 6). Los valores precargados en edición MUST mostrarse también como `dd/mm/aaaa` (HU 6).

#### Scenario: Fecha de inicio del plan

- **GIVEN** el constructor de plan
- **WHEN** el Profesor completa una fecha de inicio válida
- **THEN** el campo la muestra como `dd/mm/aaaa` y la fecha de fin calculada se muestra con el mismo formato.

#### Scenario: Precarga de edición

- **GIVEN** un plan existente con fecha de inicio `2026-10-15`
- **WHEN** el Profesor abre la modificación del plan
- **THEN** el campo «Fecha desde» muestra `15/10/2026`.

#### Scenario: Fecha de nacimiento precargada

- **GIVEN** un alumno o profesor existente con fecha de nacimiento `2000-01-15`
- **WHEN** se abre el formulario de modificación
- **THEN** el campo «Fecha de nacimiento» muestra `15/01/2000`.

### Requirement: Conservar el contrato ISO y las restricciones de calendario

La interfaz SHALL transformar la fecha visible `dd/mm/aaaa` a ISO (`YYYY-MM-DD`) antes de validar y enviar al backend. MUST rechazar textos con formato inválido y MUST conservar las restricciones de calendario: la fecha de inicio del plan no puede ser anterior a hoy (salvo conservar la fecha original en edición) y la fecha de nacimiento no puede ser posterior a hoy (HU 1, HU 6).

#### Scenario: Envío en formato ISO

- **GIVEN** un formulario válido con fecha visible `05/01/2099`
- **WHEN** el Profesor o Administrador guarda
- **THEN** la solicitud envía la fecha `2099-01-05`.

#### Scenario: Texto con formato inválido

- **GIVEN** el campo visible de fecha con `2099-01-05`
- **WHEN** se intenta guardar
- **THEN** la interfaz muestra el error de formato `dd/mm/aaaa` y no envía la solicitud.

#### Scenario: Calendario restringido

- **GIVEN** el formulario de nacimiento con fecha máxima hoy
- **WHEN** se abre el calendario
- **THEN** los días posteriores a hoy no se pueden seleccionar.
