# Spec Delta

## Purpose

Permitir al Administrador consultar y gestionar el ciclo de vida de los profesores.

## ADDED Requirements

### Requirement: Consultar la nómina

La pantalla SHALL requerir el rol Administrador para el enlace y el acceso directo. La pantalla SHALL mostrar nombre, DNI, teléfono, nacimiento, email, cantidad de alumnos activos asignados, estado y acciones aplicables (HU 30, RN-27 y RN-32).

#### Scenario: Acceso exclusivo de Administrador

- **GIVEN** una sesión de Profesor o Alumno
- **WHEN** intenta acceder directamente a la nómina
- **THEN** vuelve a Inicio sin consultar la nómina

#### Scenario: Filtrar y paginar

- **GIVEN** un Administrador autorizado que abre la nómina
- **WHEN** combina búsqueda por nombre y filtro de estado o cambia el tamaño inicial de diez filas
- **THEN** la nómina consulta los filtros y vuelve a la primera página conservando el nuevo tamaño

#### Scenario: Carga, error y ausencia de resultados

- **GIVEN** una consulta de nómina
- **WHEN** está pendiente, falla o no devuelve coincidencias
- **THEN** la pantalla distingue estos estados y ofrece reintento ante errores recuperables

### Requirement: Registrar y modificar un Profesor

El Administrador autorizado SHALL poder registrar un Profesor y modificar uno activo o dado de baja con un formulario de nombre, DNI, teléfono, nacimiento y email obligatorios, más fecha de ingreso opcional (HU 17 y HU 19, RN-25 y RN-32 a RN-33).

#### Scenario: Guardar datos

- **GIVEN** un alta nueva o un Profesor activo o dado de baja seleccionado con sus datos precargados
- **WHEN** se envían los datos válidos
- **THEN** la interfaz informa el éxito y actualiza la nómina
- **AND** la fecha de ingreso vacía deja al servidor aplicar la fecha actual al dar de alta o conservar la fecha al editar

#### Scenario: Rechazo de datos

- **GIVEN** un formulario completo
- **WHEN** la API rechaza un campo o detecta un DNI o email duplicado
- **THEN** el formulario queda abierto, conserva los valores y muestra el error asociado

### Requirement: Dar de baja a un Profesor

La pantalla SHALL ofrecer la baja para profesores activos (HU 21, RN-27 y RN-34).

#### Scenario: Confirmar o cancelar la baja

- **GIVEN** un Profesor activo que tiene alumnos asignados activos y dados de baja
- **WHEN** se abre la confirmación de baja
- **THEN** se muestra cuántos alumnos activos quedarán sin profesor
- **AND** cancelar no dispara la operación y confirmar permite informar el resultado y actualizar la nómina

### Requirement: Reactivar un Profesor

La pantalla SHALL ofrecer reactivar a un Profesor dado de baja (HU 31, RN-27 y RN-34).

#### Scenario: Confirmar la reactivación

- **GIVEN** un Profesor dado de baja seleccionado por un Administrador autorizado
- **WHEN** confirma la reactivación
- **THEN** se informa el resultado y se actualiza la nómina tras habilitar la cuenta existente sin recuperar asignaciones

#### Scenario: Rechazo del cambio de estado

- **GIVEN** una confirmación de cambio de estado abierta
- **WHEN** falla la operación
- **THEN** se comunica el error y se actualiza la nómina si el recurso ya no está disponible o cambió de estado
