# Spec Delta

## Purpose

Permitir al Administrador consultar la nómina de Alumnos y gestionar su alta, modificación, asignación o reasignación de Profesor, baja y reactivación desde una única pantalla, sobre los contratos vigentes del backend.

## ADDED Requirements

### Requirement: Acceso y datos de la nómina de Alumnos

La pantalla SHALL estar disponible solo para el rol Administrador, tanto desde la navegación como por acceso directo a `/alumnos`. La nómina SHALL mostrar, por cada Alumno activo o dado de baja, nombre, número de documento, número de teléfono, fecha de nacimiento, fecha de ingreso, email, observaciones —o «Sin observaciones» cuando no tiene—, Profesor asignado —o su ausencia— y estado (HU 25; RN-34, RN-35).

#### Scenario: Acceso exclusivo de Administrador

- **GIVEN** una sesión de Profesor o de Alumno
- **WHEN** intenta acceder directamente a `/alumnos`
- **THEN** la aplicación lo devuelve a Inicio sin consultar la nómina

#### Scenario: Nómina con datos, fechas, Profesor y estado

- **GIVEN** un Administrador autorizado que abre `/alumnos`
- **WHEN** la consulta responde con Alumnos activos y dados de baja, con y sin Profesor asignado
- **THEN** la nómina muestra los datos personales, la fecha de nacimiento, la fecha de ingreso, las observaciones, el nombre del Profesor o su ausencia, y el estado de cada fila

#### Scenario: Observaciones ausentes

- **GIVEN** un Alumno sin observaciones registradas
- **WHEN** la nómina muestra su fila
- **THEN** la columna Observaciones informa «Sin observaciones»

### Requirement: Filtros y paginación de la nómina

La nómina SHALL permitir buscar por nombre y filtrar por estado y por presencia de Profesor, combinando los filtros. SHALL mostrar diez filas por página por defecto y permitir cambiar el tamaño. Cambiar la búsqueda, un filtro o el tamaño SHALL volver a la primera página (HU 25).

#### Scenario: Filtros combinados

- **GIVEN** un Administrador autorizado con la nómina abierta
- **WHEN** combina una parte del nombre con el estado «de baja» y «con Profesor»
- **THEN** la nómina muestra solo los Alumnos que cumplen las tres condiciones

#### Scenario: Paginación y tamaño de página

- **GIVEN** una nómina con más coincidencias que una página
- **WHEN** el Administrador cambia de página o elige otro tamaño de página
- **THEN** la nómina consulta y muestra la página y el tamaño elegidos, y el tamaño nuevo se aplica desde la primera página

#### Scenario: Filtros sin coincidencias

- **GIVEN** una combinación de filtros sin resultados
- **WHEN** la consulta responde con una página vacía
- **THEN** la nómina informa que no hay Alumnos para los filtros aplicados y permite limpiarlos

### Requirement: Estados de carga, error y acciones de la nómina

La nómina SHALL distinguir la carga, el error y la ausencia de resultados. Ante un error recuperable SHALL ofrecer reintento; ante un rechazo de sesión o de permisos SHALL informarlo sin reintentar. Cada fila SHALL ofrecer solo las acciones válidas para su estado: modificar siempre; asignar Profesor y dar de baja si está activo; reactivar si está dado de baja (HU 25; HU 20, HU 23, HU 24).

#### Scenario: Carga y error de la nómina

- **GIVEN** una consulta de nómina pendiente o fallida
- **WHEN** la pantalla renderiza el resultado
- **THEN** muestra un estado de carga o un mensaje de error, y solo ofrece reintento cuando el error es recuperable

#### Scenario: Acciones según el estado

- **GIVEN** una fila de Alumno activo y otra de Alumno dado de baja
- **WHEN** el Administrador revisa sus acciones
- **THEN** la fila activa ofrece modificar, asignar o reasignar Profesor y dar de baja
- **AND** la fila dada de baja ofrece modificar y reactivar, sin ofrecer asignación ni baja

### Requirement: Alta de Alumno

El Administrador SHALL poder dar de alta un Alumno con nombre, número de documento, número de teléfono, fecha de nacimiento, email y un Profesor activo obligatorios, más observaciones y fecha de ingreso opcionales. El Profesor SHALL elegirse entre Profesores activos buscando por nombre. El servidor SHALL crear la cuenta y aplicar la fecha de ingreso por defecto cuando se omita (HU 16; RN-25, RN-26, RN-32, RN-33).

#### Scenario: Alta exitosa

- **GIVEN** un formulario de alta completo con un Profesor activo seleccionado
- **WHEN** el Administrador confirma el alta y la API responde con éxito
- **THEN** la interfaz informa que el Alumno fue registrado, cierra el formulario y muestra la nómina actualizada

#### Scenario: Profesor activo mediante búsqueda

- **GIVEN** el formulario de alta con Profesores activos y dados de baja registrados
- **WHEN** el Administrador busca por una parte del nombre
- **THEN** la selección muestra solo Profesores activos que coinciden, paginados de diez en diez, y permite elegir uno

#### Scenario: Datos inválidos o conflicto de identidad

- **GIVEN** un formulario de alta con datos inválidos, un documento de Alumno ya registrado o un email ya usado
- **WHEN** la API rechaza la solicitud
- **THEN** el formulario permanece abierto, conserva los valores y muestra el error en el campo correspondiente

#### Scenario: Profesor no disponible al confirmar

- **GIVEN** un formulario de alta con un Profesor que dejó de estar activo o ya no existe
- **WHEN** el Administrador confirma el alta
- **THEN** el formulario permanece abierto y comunica el rechazo sin informar un alta exitosa

### Requirement: Modificación de Alumno

El Administrador SHALL poder modificar nombre, número de documento, número de teléfono, fecha de nacimiento, email, fecha de ingreso y observaciones de un Alumno activo o dado de baja, con los datos ya registrados precargados. El Profesor asignado y el estado SHALL mostrarse como datos no editables. Vaciar las observaciones SHALL eliminarlas y dejar vacía la fecha de ingreso SHALL conservar la registrada (HU 18; RN-25, RN-32).

#### Scenario: Edición exitosa

- **GIVEN** un Alumno seleccionado desde la nómina, activo o dado de baja, con sus datos precargados
- **WHEN** el Administrador envía datos válidos
- **THEN** la interfaz informa que el Alumno fue modificado, cierra el formulario y muestra la nómina actualizada
- **AND** el Profesor asignado y el estado no cambian

#### Scenario: Observaciones eliminadas y fecha conservada

- **GIVEN** un Alumno con observaciones y fecha de ingreso registradas
- **WHEN** el Administrador vacía las observaciones y deja vacía la fecha de ingreso
- **THEN** la edición se envía sin fecha de ingreso y con las observaciones eliminadas
- **AND** la interfaz muestra al Alumno sin observaciones y con la fecha de ingreso anterior

#### Scenario: Conflicto de documento o email

- **GIVEN** una edición que usa el documento de otro Alumno o el email de otro usuario
- **WHEN** la API rechaza la solicitud con un conflicto
- **THEN** el formulario permanece abierto y señala el documento o el email sin perder los valores ingresados

### Requirement: Asignación o reasignación de Profesor

El Administrador SHALL poder asignar un Profesor activo a un Alumno activo sin Profesor o reasignarle otro. La selección SHALL buscar Profesores activos por nombre con diez resultados por página. Antes de confirmar SHALL mostrarse el Profesor actual —o su ausencia— y el nuevo, y la confirmación SHALL requerir un Profesor distinto del actual (HU 23; RN-26, RN-27, RN-35).

#### Scenario: Asignación a un Alumno sin Profesor

- **GIVEN** un Alumno activo sin Profesor y un Profesor activo seleccionado
- **WHEN** el Administrador confirma la asignación
- **THEN** la interfaz informa que el Profesor fue asignado y la nómina muestra el nuevo Profesor

#### Scenario: Reasignación con Profesor actual visible

- **GIVEN** un Alumno activo con un Profesor asignado y otro Profesor activo seleccionado
- **WHEN** el Administrador abre la confirmación
- **THEN** la confirmación muestra el Profesor actual y el nuevo
- **AND** confirmar informa el éxito y la nómina muestra el Profesor nuevo

#### Scenario: Alumno o Profesor inactivo, o conflicto concurrente

- **GIVEN** un Alumno que dejó de estar activo, un Profesor que dejó de estar activo o un cambio concurrente de asignación
- **WHEN** la API rechaza la operación
- **THEN** la interfaz comunica el rechazo, no informa éxito y actualiza la nómina con el estado vigente del servidor

### Requirement: Baja de Alumno

El Administrador SHALL poder dar de baja a un Alumno activo después de una confirmación explícita que indique que conservará su historial y que su cuenta dejará de habilitar el acceso. Cancelar la confirmación SHALL no enviar la solicitud; confirmar SHALL informar el resultado del servidor (HU 20; RN-29, RN-34, RN-35).

#### Scenario: Confirmar o cancelar la baja

- **GIVEN** un Alumno activo en la nómina
- **WHEN** el Administrador abre la baja y la cancela
- **THEN** no se envía la solicitud y el Alumno no cambia
- **AND** al confirmar, la interfaz informa que el Alumno fue dado de baja y la nómina muestra su estado «de baja»

#### Scenario: Baja rechazada

- **GIVEN** una confirmación de baja abierta para un Alumno que ya no está activo o que dejó de estar disponible
- **WHEN** la API rechaza la operación
- **THEN** la confirmación permanece abierta, comunica el rechazo y la nómina se actualiza sin informar una baja exitosa

### Requirement: Reactivación de Alumno

El Administrador SHALL poder reactivar a un Alumno dado de baja después de una confirmación explícita. La confirmación SHALL informar que se habilita la cuenta existente, que el historial se conserva y que el Profesor asignado se conservará solo si sigue activo; en caso contrario, el Alumno quedará sin Profesor (HU 24; RN-29, RN-30, RN-31, RN-34).

#### Scenario: Reactivación confirmada

- **GIVEN** un Alumno dado de baja en la nómina
- **WHEN** el Administrador confirma la reactivación
- **THEN** la interfaz informa que el Alumno fue reactivado y la nómina muestra su estado activo y el Profesor resultante

#### Scenario: Reactivación rechazada

- **GIVEN** una confirmación de reactivación abierta para un Alumno que ya está activo o cuyo estado cambió
- **WHEN** la API rechaza la operación
- **THEN** la confirmación permanece abierta, comunica el rechazo y la nómina se actualiza sin informar una reactivación exitosa

### Requirement: Rechazos del servidor en la gestión

Toda operación de gestión SHALL informar los rechazos del servidor sin simular éxito ni cerrar el formulario o la confirmación. Un `401` SHALL indicar que la sesión venció; un `403`, que falta permiso; un `400` SHALL asociar los errores por campo al formulario y un `404` o `409` SHALL comunicar que el recurso o su estado ya no están disponibles (HU 16, HU 18, HU 20, HU 23, HU 24; RN-25, RN-26, RN-31, RN-34).

#### Scenario: Sesión vencida o falta de permiso

- **GIVEN** una operación enviada con una sesión vencida o sin el permiso requerido
- **WHEN** la API responde `401` o `403`
- **THEN** la interfaz muestra el mensaje correspondiente y no presenta la operación como exitosa

#### Scenario: Recurso o estado desactualizado

- **GIVEN** un formulario o una confirmación abierta sobre un Alumno que ya no existe o cambió de estado
- **WHEN** la API responde `404` o `409`
- **THEN** la interfaz comunica el rechazo y actualiza la nómina con los datos vigentes
