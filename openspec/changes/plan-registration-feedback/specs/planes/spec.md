# Especificación delta: Constructor de planes

## ADDED Requirements

### Requirement: Mostrar la fecha de fin calculada en el constructor

El constructor de plan SHALL mostrar la fecha de fin calculada a partir de la fecha de inicio y la cantidad de semanas, con un rango inclusivo de `cantidadSemanas * 7 - 1` días, actualizada al cambiar cualquiera de los dos valores (HU 1).

#### Scenario: Fecha de fin con cuatro semanas

- **GIVEN** el constructor con fecha de inicio 2026-01-05 y duración de 4 semanas
- **WHEN** se muestran los campos del plan
- **THEN** la fecha de fin mostrada es 2026-02-01.

#### Scenario: Cambiar la duración actualiza la fecha de fin

- **GIVEN** el constructor con fecha de inicio 2026-01-05 y fecha de fin 2026-02-01
- **WHEN** el Profesor cambia la duración a 6 semanas
- **THEN** la fecha de fin mostrada pasa a ser 2026-02-15.

#### Scenario: Sin fecha de inicio válida

- **GIVEN** el constructor sin fecha de inicio
- **WHEN** se muestran los campos del plan
- **THEN** la fecha de fin queda vacía y no se inventa un valor.

### Requirement: Redirigir a «Mis alumnos» al registrar un plan

Cuando un alta de plan se guarda con éxito, la interfaz SHALL volver al listado «Mis alumnos» y mostrar allí un mensaje de éxito con el número de plan y el alumno. El constructor MUST quedar cerrado y el mensaje MUST conservar el alumno con el que se registró el plan (HU 1).

#### Scenario: Alta exitosa

- **GIVEN** un Profesor completando un plan en la ficha de un alumno
- **WHEN** guarda el plan y el backend responde éxito
- **THEN** vuelve al listado «Mis alumnos» con el mensaje «Se registró el plan N.º X para <alumno>.» y la ficha queda cerrada.

#### Scenario: Alta con error

- **GIVEN** un Profesor intentando registrar un plan
- **WHEN** el backend rechaza el alta
- **THEN** permanece en el constructor con los datos cargados y el error visible.

### Requirement: Actualizar el nombre del alumno en el constructor

Al crear un plan desde la ficha de un alumno, si el Profesor cambia el destinatario en el selector «Alumno», el encabezado de la ficha SHALL mostrar el nombre del alumno seleccionado (HU 1).

#### Scenario: Cambiar el alumno destinatario

- **GIVEN** un Profesor creando un plan desde la ficha de un alumno
- **WHEN** cambia el selector «Alumno» a otro alumno asignado
- **THEN** el nombre mostrado en el encabezado de la ficha pasa a ser el del alumno elegido.

### Requirement: Rechazar fechas de inicio anteriores a hoy

El alta de un plan SHALL rechazar una fecha de inicio anterior a la fecha actual con un mensaje de validación, sin enviar la solicitud (HU 1). Al modificar un plan SHALL permitirse conservar la fecha original aunque sea anterior a hoy, pero MUST rechazarse cualquier otra fecha anterior (HU 6).

#### Scenario: Alta con fecha pasada

- **GIVEN** un Profesor completando un plan nuevo con fecha de inicio anterior a hoy
- **WHEN** intenta guardar
- **THEN** ve el mensaje «La fecha de inicio no puede ser anterior a hoy.» y no se envía el alta.

#### Scenario: El calendario bloquea fechas anteriores

- **GIVEN** el constructor de plan con la fecha de hoy como mínimo
- **WHEN** el Profesor abre el calendario de «Fecha desde»
- **THEN** los días anteriores a hoy no se pueden seleccionar.

#### Scenario: Alta con fecha de hoy o futura

- **GIVEN** un Profesor completando un plan nuevo con fecha de inicio igual o posterior a hoy
- **WHEN** guarda con el resto de los datos válidos
- **THEN** el alta se envía correctamente.

#### Scenario: Modificar conservando la fecha original

- **GIVEN** un Profesor modificando un plan existente iniciado antes de hoy
- **WHEN** guarda sin cambiar la fecha de inicio
- **THEN** la modificación se envía correctamente.
