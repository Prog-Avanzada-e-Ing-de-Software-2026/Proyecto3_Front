# Historial de entrenamientos desde Mis alumnos

## ADDED Requirements

### Requirement: Acceso del Profesor al historial en la ficha

La ficha en Mis alumnos SHALL permitir que el Profesor con permiso de consulta abra el historial de un Alumno activo que tenga asignado. La pestaña MUST indicar si el historial está bloqueado por falta de permiso o por la baja del Alumno. Si el backend deniega el acceso, la interfaz MUST informar el rechazo (HU 9, RN-34 y RN-35).

#### Scenario: Abrir el historial de un Alumno asignado

- **GIVEN** un Profesor con permiso de consulta y un Alumno activo asignado
- **WHEN** abre «Ver ficha» y selecciona «Entrenamientos»
- **THEN** ve el historial de ese Alumno dentro de la ficha.

#### Scenario: Alumno dado de baja o Profesor sin permiso

- **GIVEN** una ficha del Profesor y un Alumno dado de baja o un Profesor sin permiso de consulta
- **WHEN** abre «Entrenamientos»
- **THEN** ve un aviso con el motivo y el historial queda inaccesible.

#### Scenario: Pérdida de acceso

- **GIVEN** que una ficha quedó abierta y el backend ya no autoriza al Profesor a consultar ese historial o su detalle
- **WHEN** la consulta es rechazada por falta de acceso
- **THEN** la interfaz informa el rechazo y omite los datos de la consulta denegada.

### Requirement: Listado y detalle dentro de la ficha

La pestaña «Entrenamientos» SHALL mostrar fecha y plan de cada entrenamiento, del más reciente al más antiguo, con filtro de fechas y 10 filas por defecto. El Profesor MUST poder abrir el detalle. La pestaña SHALL distinguir carga, vacío y error, y reiniciar filtros, página y detalle al cambiar de Alumno (HU 9, RN-35 y RN-39).

#### Scenario: Consultar listado, filtrar y abrir un detalle

- **GIVEN** un Profesor autorizado y un Alumno con entrenamientos
- **WHEN** abre la pestaña, aplica un rango y selecciona «Ver detalle»
- **THEN** la página inicial trae 10 filas como límite, el filtro acota el listado y el detalle muestra el comentario, los ejercicios, sus series y las fotos disponibles.

#### Scenario: Consultar el historial de otro Alumno

- **GIVEN** que el Profesor filtró o paginó el historial de un Alumno
- **WHEN** vuelve a Mis alumnos, abre otra ficha asignada y selecciona «Entrenamientos»
- **THEN** ve la página inicial del nuevo titular, con los filtros iniciales y el detalle cerrado.

#### Scenario: Carga, consulta vacía o fallo recuperable

- **GIVEN** que el Profesor abre la pestaña de un Alumno que puede consultar
- **WHEN** el historial está cargando, la consulta termina sin registros o falla por un motivo recuperable
- **THEN** la interfaz muestra el estado correspondiente y el fallo recuperable ofrece reintento.
