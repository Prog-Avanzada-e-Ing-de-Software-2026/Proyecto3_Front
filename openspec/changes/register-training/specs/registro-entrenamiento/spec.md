# Registro de entrenamiento

## Purpose

Permitir que un Alumno registre los ejercicios y series que realizó con la opción de usar su plan vigente como guía, y consulte después el resultado.

## ADDED Requirements

### Requirement: Acceso al registro

La interfaz SHALL habilitar el registro desde «Entrenar» únicamente al Alumno activo con permiso de registro y plan vigente. Deberá distinguir falta de plan, falta de acceso y fallos de consulta (HU 8, RN-16, RN-17 y RN-34).

#### Scenario: Consulta inicial

- **GIVEN** un Alumno autenticado con permiso de registro
- **WHEN** abre «Entrenar»
- **THEN** se informa la carga mientras se consultan su perfil y plan, y se habilita el formulario al confirmar el plan vigente.

#### Scenario: Alumno sin plan vigente

- **GIVEN** un Alumno autorizado cuyo plan vigente no existe
- **WHEN** abre «Entrenar»
- **THEN** se informa que necesita un plan vigente y la interfaz impide iniciar o finalizar un registro.

#### Scenario: Acceso denegado o consulta fallida

- **GIVEN** una apertura desde la navegación o por URL directa
- **WHEN** falta sesión o permiso, el backend rechaza al Alumno o falla una consulta de perfil o plan
- **THEN** se impide el registro y se muestra el estado de sesión, acceso o error que corresponda. Un error de consulta recuperable ofrece reintento.

### Requirement: Guía del plan vigente

La interfaz SHALL permitir elegir un día y una semana del plan vigente y mostrar movilidad, core y fuerza del día con la prescripción de esa semana. Cambiar la guía conserva lo ya cargado. Día y semana pertenecen únicamente a la guía (HU 8, RN-16).

#### Scenario: Cambiar la guía en curso

- **GIVEN** un plan vigente con varios días y semanas y series ya cargadas
- **WHEN** el Alumno cambia el día o la semana
- **THEN** la guía muestra los bloques y prescripciones correspondientes y conserva los ejercicios, series y comentario del formulario.

### Requirement: Ejercicios realizados y fotos

La interfaz SHALL permitir agregar ejercicios desde la guía o el catálogo, corregir la selección y quitar ejercicios durante la carga. Se admite omitir todos los ejercicios sugeridos y cada ejercicio puede aparecer una sola vez. Donde se muestre un ejercicio se deberá poder abrir su foto cuando esté disponible (HU 8, RN-16 y RN-21).

#### Scenario: Registrar un ejercicio adicional

- **GIVEN** un registro en curso
- **WHEN** el Alumno busca en el catálogo y elige un ejercicio disponible fuera del plan
- **THEN** puede agregarlo aunque haya omitido los ejercicios sugeridos, ver su foto si existe y quitarlo antes de finalizar.

#### Scenario: Evitar duplicados entre orígenes

- **GIVEN** un ejercicio agregado desde la guía
- **WHEN** el Alumno busca el mismo ejercicio en el catálogo
- **THEN** la interfaz impide agregarlo por segunda vez.

#### Scenario: Búsqueda sin resultados o fallida

- **GIVEN** un formulario con series cargadas
- **WHEN** el Alumno busca en el catálogo
- **THEN** la interfaz muestra si está buscando, si no hubo coincidencias o si falló la consulta, y conserva lo cargado.

### Requirement: Última carga de un ejercicio

La interfaz SHALL mostrar la fecha y todas las series de la última carga disponible al agregar un ejercicio. Deberá distinguir carga en curso, ausencia de registros y error de consulta, manteniendo la edición disponible en todos esos estados (HU 8 y HU 10).

#### Scenario: Mostrar la carga previa

- **GIVEN** un ejercicio con carga previa
- **WHEN** se agrega desde la guía o el catálogo
- **THEN** se muestra su última fecha y las cantidades y pesos disponibles de todas sus series, sin modificar las series del formulario.

#### Scenario: Última carga ausente o inaccesible

- **GIVEN** un ejercicio recién agregado
- **WHEN** su consulta devuelve que nunca fue realizado o falla
- **THEN** la interfaz informa el estado correspondiente y permite seguir cargando series.

### Requirement: Edición y validación antes de finalizar

La interfaz SHALL permitir agregar, corregir y quitar series de cada ejercicio, y escribir un comentario opcional. Antes de finalizar exige al menos un ejercicio, al menos una serie por ejercicio, cantidad entera entre 1 y 2147483647, y peso ausente o entre 0 y 9999,99 con hasta dos decimales. La fecha del entrenamiento es la asignada por el servidor y permanece fuera de la edición (HU 8, RN-18, RN-21, RN-22 y RN-23).

#### Scenario: Corregir un entrenamiento incompleto

- **GIVEN** un formulario vacío, un ejercicio sin series o una serie con cantidad o peso fuera del rango admitido, o peso con más de dos decimales
- **WHEN** el Alumno intenta finalizar
- **THEN** la interfaz indica qué debe corregir y el entrenamiento sigue en curso.

#### Scenario: Series válidas con peso opcional

- **GIVEN** que el Alumno cargó al menos un ejercicio
- **WHEN** completa una serie con cantidad válida y peso en blanco o igual a cero
- **THEN** la interfaz admite ambas opciones y permite finalizar cuando se cumplen los demás mínimos, con o sin comentario.

### Requirement: Confirmación y recuperación del registro

La interfaz SHALL impedir envíos repetidos mientras finaliza el entrenamiento y confirmar el éxito con la fecha y el plan que asignó el servidor. Los fallos deberán conservar el formulario. Si el plan deja de estar vigente se informa el motivo y se vuelve a consultar el plan. Si el guardado aún no está disponible, se informa que no se pudo finalizar (HU 8, RN-16, RN-17, RN-18, RN-23 y RN-34).

#### Scenario: Guardado confirmado

- **GIVEN** un formulario válido con una guía seleccionada
- **WHEN** el servidor confirma el registro
- **THEN** se informa el éxito con la fecha y el plan registrados, se limpia el formulario y el nuevo entrenamiento se puede consultar en el historial sin conservar el día ni la semana elegidos.

#### Scenario: El plan cambia antes de guardar

- **GIVEN** un Alumno con un formulario válido y un plan usado como guía
- **WHEN** el servidor confirma el registro asociado a otro plan que ahora está vigente
- **THEN** la confirmación muestra el plan efectivamente asignado.

#### Scenario: El servidor rechaza el guardado

- **GIVEN** un formulario válido
- **WHEN** el servidor rechaza la operación por falta de plan, un ejercicio que dejó de estar disponible o datos inválidos, o falla el servicio
- **THEN** la interfaz informa el motivo, conserva lo cargado y permite corregir o reintentar según el error. Si el rechazo identifica un campo, muestra el mensaje en ese campo. Si identifica un error semántico conocido sin campo, explica qué se debe corregir.
