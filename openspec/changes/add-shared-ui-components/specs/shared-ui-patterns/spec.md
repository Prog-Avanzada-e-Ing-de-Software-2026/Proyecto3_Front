# Spec Delta

## ADDED Requirements

### Requirement: Controles de formulario accesibles

La interfaz SHALL presentar etiquetas, ayuda y errores asociados a los campos y permitir operar los controles con el teclado.

#### Scenario: Campo inválido

- **GIVEN** un campo con etiqueta y un mensaje de validación
- **WHEN** la persona enfoca el campo
- **THEN** el campo expone su nombre, su estado inválido y el mensaje asociado

#### Scenario: Selección por teclado

- **GIVEN** una lista de opciones y una casilla sin seleccionar
- **WHEN** la persona selecciona una opción y activa la casilla con el teclado
- **THEN** los controles reflejan y conservan los valores seleccionados

### Requirement: Confirmación explícita de una acción

La interfaz SHALL pedir confirmación antes de ejecutar la acción configurada. Mientras se ejecuta, impedirá nuevas confirmaciones y mostrará que está en curso.

#### Scenario: Cancelación

- **GIVEN** un diálogo de confirmación abierto
- **WHEN** la persona cancela
- **THEN** el diálogo se cierra sin ejecutar la acción

#### Scenario: Confirmación exitosa

- **GIVEN** un diálogo de confirmación abierto
- **WHEN** la persona confirma y la acción termina con éxito
- **THEN** la acción se ejecuta una sola vez y el diálogo se cierra

#### Scenario: Acción fallida

- **GIVEN** una confirmación en curso
- **WHEN** la acción termina con un error
- **THEN** el diálogo permanece abierto, muestra el error y permite volver a confirmar

### Requirement: Presentación común de listados y contenido

La interfaz SHALL permitir que una tabla presente encabezados y celdas con texto, estados o acciones. Los estados vacíos, alertas, tarjetas y menús de acciones SHALL usar el tema de HercFit.

#### Scenario: Tabla con contenido mixto

- **GIVEN** un listado con columnas de texto, estado y acciones
- **WHEN** la persona abre el listado
- **THEN** las celdas muestran el texto, el estado y los controles correspondientes a cada fila

#### Scenario: Tabla con totales

- **GIVEN** un listado que incluye una fila de totales
- **WHEN** la persona consulta la tabla
- **THEN** el total aparece en el pie de la tabla y su etiqueta puede ocupar varias columnas

#### Scenario: Tabla sin resultados

- **GIVEN** un listado sin filas
- **WHEN** se presenta la tabla
- **THEN** conserva sus encabezados e informa que no hay resultados
