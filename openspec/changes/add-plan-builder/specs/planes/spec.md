# Spec Delta

## ADDED Requirements

### Requirement: Elegir un alumno asignado

El sistema SHALL mostrar al profesor autenticado el listado de sus alumnos asignados, con búsqueda por nombre y paginación. Por defecto SHALL listar solo los activos; un control «Mostrar inactivos» SHALL incluir también a los inactivos y dados de baja. Los inactivos SHALL mostrarse con la marca «Inactivo» y su ficha MUST ser de solo lectura, sin ofrecer el alta de un plan. La lista MUST excluir a los alumnos de otro profesor. Trazabilidad: HU 1, RN-10 y RN-35.

#### Scenario: Listado con alumnos asignados

- **GIVEN** un profesor con alumnos activos asignados
- **WHEN** abre «Mis alumnos»
- **THEN** ve cada alumno con su nombre y una acción para crearle un plan

#### Scenario: Inactivos ocultos por defecto

- **GIVEN** un profesor con un alumno inactivo o dado de baja asignado
- **WHEN** abre «Mis alumnos» sin activar el control
- **THEN** el alumno inactivo no aparece en el listado

#### Scenario: Mostrar inactivos

- **GIVEN** un profesor con un alumno inactivo o dado de baja asignado
- **WHEN** activa «Mostrar inactivos»
- **THEN** el alumno aparece con la marca «Inactivo»
- **AND** su ficha no ofrece el alta de un plan

#### Scenario: Búsqueda sin coincidencias

- **GIVEN** que el profesor está en «Mis alumnos»
- **WHEN** busca un nombre que no corresponde a ninguno de sus alumnos
- **THEN** la pantalla informa que no hay resultados y conserva la búsqueda para corregirla

#### Scenario: Carga y error del listado

- **GIVEN** que el profesor abre «Mis alumnos»
- **WHEN** la consulta está pendiente o falla
- **THEN** la pantalla muestra un estado de carga y, si falla, un mensaje de error con la opción de volver a intentar
- **AND** no muestra una lista vacía como si no hubiera alumnos

### Requirement: Abrir el constructor para un alumno asignado

El sistema SHALL abrir el constructor de plan para el alumno seleccionado y mostrar su nombre como destinatario. Si el identificador de la ruta no corresponde a un alumno asignado, MUST informarlo y ofrecer volver al listado, sin habilitar el envío. Trazabilidad: HU 1 y RN-10.

#### Scenario: Acceso desde el listado

- **GIVEN** un profesor en «Mis alumnos»
- **WHEN** elige «Crear plan» para un alumno
- **THEN** llega al constructor con ese alumno identificado y el formulario vacío

#### Scenario: Acceso directo con un alumno ajeno

- **GIVEN** un profesor autenticado y una URL con el identificador de un alumno que no tiene asignado
- **WHEN** abre la URL directamente
- **THEN** la pantalla indica que el alumno no está disponible para él y no permite enviar el plan

### Requirement: Cambiar el alumno destinatario

El constructor SHALL permitir elegir entre los alumnos activos asignados al profesor, con el alumno de la ruta preseleccionado. Al cambiar el alumno, MUST actualizar el destinatario del alta y el nombre mostrado, sin perder los datos ya cargados. Trazabilidad: HU 1 y RN-10.

#### Scenario: Cambio de alumno

- **GIVEN** un profesor con dos alumnos asignados y un constructor abierto para uno de ellos
- **WHEN** elige el otro alumno en el campo «Alumno»
- **THEN** el constructor conserva la estructura ya cargada y el alta queda destinada al alumno elegido

#### Scenario: Alumno preseleccionado

- **GIVEN** un profesor que abrió el constructor desde «Mis alumnos»
- **WHEN** el constructor se monta
- **THEN** el campo «Alumno» aparece con ese alumno seleccionado y permite cambiarlo

### Requirement: Definir la estructura del plan

El sistema SHALL permitir completar fecha de inicio, cantidad de semanas, objetivo, comentario opcional, bloques de movilidad y core, entre 1 y 5 días de fuerza y una prescripción por semana. La interfaz MUST validar el formato y los límites observables del contrato (fecha `YYYY-MM-DD`, 4 a 12 semanas, bloques no vacíos, cada día con al menos un ejercicio de fuerza y comentario de hasta 1000 caracteres) antes de enviar. Trazabilidad: HU 1, RN-01, RN-02, RN-03, RN-04 y RN-07.

#### Scenario: Datos incompletos o fuera de rango

- **GIVEN** que el profesor está completando el plan
- **WHEN** intenta enviar sin fecha, con 3 semanas, sin movilidad, sin core, con un día sin ejercicios de fuerza o con 6 días
- **THEN** la pantalla señala el campo o bloque afectado y no envía la solicitud

#### Scenario: Comentario opcional

- **GIVEN** un plan con el resto de los datos válidos
- **WHEN** el profesor deja el comentario vacío
- **THEN** el formulario permite enviar y el comentario no se exige

#### Scenario: Cantidad de semanas y prescripciones

- **GIVEN** que el profesor elige una cantidad de semanas entre 4 y 12
- **WHEN** cambia la cantidad
- **THEN** la pantalla muestra exactamente una prescripción por semana y conserva los valores ya cargados para las semanas que siguen existiendo

#### Scenario: Prescripción semanal editable

- **GIVEN** una prescripción semanal
- **WHEN** el profesor edita series, cantidad objetivo, RIR y descanso
- **THEN** la pantalla conserva esos valores y los envía en el alta

### Requirement: Seleccionar ejercicios por bloque

El sistema SHALL permitir buscar ejercicios del catálogo y agregarlos a movilidad, a core o a la fuerza de un día, conservando el orden en que se agregan. La interfaz MUST impedir agregar un ejercicio repetido dentro del mismo día considerando movilidad, core y fuerza, y MAY permitir el mismo ejercicio en días distintos. Trazabilidad: HU 1, RN-02, RN-05 y RN-39.

#### Scenario: Búsqueda y selección de un ejercicio

- **GIVEN** que el profesor está editando un bloque
- **WHEN** busca por nombre y elige un ejercicio del resultado
- **THEN** el ejercicio se agrega al final del bloque con su nombre y, si tiene foto, con la imagen vigente

#### Scenario: Ejercicio repetido en el mismo día

- **GIVEN** un plan con «Sentadilla» en la movilidad
- **WHEN** el profesor intenta agregar «Sentadilla» a la fuerza de un día
- **THEN** la pantalla no agrega el ejercicio e informa que ya está incluido en ese día

#### Scenario: Mismo ejercicio en días distintos

- **GIVEN** un plan con «Sentadilla» en la fuerza del día 1
- **WHEN** el profesor la agrega a la fuerza del día 3
- **THEN** la pantalla permite la inclusión en el día 3

#### Scenario: Catálogo de ejercicios vacío o con error

- **GIVEN** que el profesor busca ejercicios
- **WHEN** la consulta no devuelve resultados o falla
- **THEN** la pantalla informa el estado correspondiente sin bloquear el resto del formulario

### Requirement: Reordenar los ejercicios de un bloque

El sistema SHALL permitir mover un ejercicio dentro de su bloque arrastrando su fila para elegir el orden que se enviará en el alta. Trazabilidad: HU 1 y RN-02.

#### Scenario: Mover un ejercicio hacia abajo

- **GIVEN** un bloque con tres ejercicios
- **WHEN** se arrastra el primero y se suelta sobre el segundo
- **THEN** el orden del bloque cambia y el alta envía ese nuevo orden

### Requirement: Quitar un ejercicio de un bloque

Cada fila de un bloque SHALL ofrecer un botón de papelera rojo que quita el ejercicio del bloque. Trazabilidad: HU 1.

#### Scenario: Quitar un ejercicio

- **GIVEN** un bloque con un ejercicio
- **WHEN** se pulsa su botón de papelera
- **THEN** el ejercicio desaparece del bloque

### Requirement: Enviar el plan y comunicar el resultado

El sistema SHALL enviar el plan al backend y MUST impedir envíos duplicados mientras la solicitud está pendiente. Al confirmarse, SHALL informar el número de plan registrado. Los errores del servidor MUST presentarse según su causa: validación por campo, falta de permiso o perfil, conflicto de período o fallo de conexión. Trazabilidad: HU 1, RN-09, RN-10 y RN-11.

#### Scenario: Alta exitosa

- **GIVEN** un formulario completo y válido para un alumno asignado
- **WHEN** el profesor envía el plan y el backend responde `201`
- **THEN** la pantalla confirma el alta e informa el número de plan asignado
- **AND** el formulario no vuelve a enviarse mientras la solicitud estaba pendiente

#### Scenario: Error de validación del servidor

- **GIVEN** que el backend responde `400` con el detalle por campo
- **WHEN** el profesor recibe la respuesta
- **THEN** cada mensaje se muestra junto al campo correspondiente y el plan no se considera registrado

#### Scenario: Conflicto de período

- **GIVEN** que el backend responde `409` por un período solapado
- **WHEN** el profesor recibe la respuesta
- **THEN** la pantalla informa que el período se solapa con otro plan vigente del alumno y conserva los datos ingresados

#### Scenario: Alumno no disponible para el profesor

- **GIVEN** que el backend responde `403` porque el alumno no está asignado o está dado de baja
- **WHEN** el profesor recibe la respuesta
- **THEN** la pantalla informa que no puede registrar el plan para ese alumno y no lo presenta como un error de formato

#### Scenario: Fallo de conexión o servidor

- **GIVEN** que la solicitud falla por conexión, tiempo de espera o error del servidor
- **WHEN** el profesor recibe el fallo
- **THEN** la pantalla informa que no pudo registrar el plan y permite volver a intentar sin perder los datos

### Requirement: Respetar rol y permisos en la interfaz

El sistema SHALL mostrar la entrada y las acciones de alta solo a un profesor con `plan:crear`, y MUST mantener las lecturas de apoyo detrás de `alumno:consultar`, `ejercicio:consultar` y `objetivo-plan:consultar`. Mientras los permisos se están cargando, MUST NOT presentar el alta como disponible. Trazabilidad: HU 1 y RN-10.

#### Scenario: Sesión sin permiso de alta

- **GIVEN** una sesión autenticada sin `plan:crear`
- **WHEN** intenta acceder al constructor por URL
- **THEN** la pantalla no muestra el formulario y ofrece volver a un destino permitido

#### Scenario: Permisos en carga

- **GIVEN** que la sesión todavía se está resolviendo
- **WHEN** la pantalla de alumnos se monta
- **THEN** no muestra la acción de crear plan como disponible hasta conocer los permisos

### Requirement: Operar la pantalla con accesibilidad y en ambos tamaños

El sistema SHALL etiquetar los campos y asociar los errores a su control, permitir completar y enviar el formulario por teclado y mantener la legibilidad y las acciones en móvil y escritorio. Trazabilidad: HU 1.

#### Scenario: Navegación por teclado

- **GIVEN** que la persona usa solo el teclado
- **WHEN** recorre el constructor
- **THEN** puede llegar a cada campo, agregar o quitar ejercicios y enviar el formulario, con el foco visible

#### Scenario: Error anunciado

- **GIVEN** un campo con un error de validación
- **WHEN** el campo recibe el foco
- **THEN** el mensaje está asociado al control y se anuncia como inválido

#### Scenario: Vista móvil y de escritorio

- **GIVEN** un profesor en un teléfono o en un escritorio
- **WHEN** recorre el listado y el constructor
- **THEN** puede leer los datos y completar las acciones sin superposiciones ni controles inaccesibles
