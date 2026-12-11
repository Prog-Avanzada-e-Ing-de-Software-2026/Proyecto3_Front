# Spec Delta

## ADDED Requirements

### Requirement: Consultar los alumnos sin plan o por vencer (HU 5 y RN-40)

La aplicación SHALL montar una pantalla de seguimiento en la ruta `/alumnos-sin-plan-o-por-vencer`, accesible para una sesión con rol Profesor. La pantalla MUST consumir `GET /api/planes/seguimiento?dias=N` y SHALL mostrar una tabla con una fila por alumno, con su nombre, su estado y su fecha de fin cuando aplique.

#### Scenario: Lista con alumnos en seguimiento

- **Given** un profesor con alumnos sin plan o por vencer
- **When** abre la ruta `/alumnos-sin-plan-o-por-vencer`
- **Then** ve una tabla con una fila por cada alumno que devuelve el backend

#### Scenario: Estado y fecha de fin

- **Given** un alumno con estado `sin_plan` y otro con `por_terminar` y `fechaFin` presente
- **When** se muestra la tabla
- **Then** el primero se muestra con el estado «Sin plan» y sin fecha de fin
- **And** el segundo se muestra con «Por terminar» y su fecha de fin

### Requirement: Seleccionar el horizonte de días (HU 5)

La aplicación SHALL ofrecer un selector de días (N) que MUST iniciar en 7, SHALL aceptar solo enteros entre 1 y 365 inclusive —límite máximo coordinado con el backend— y MUST recargar la lista con el nuevo valor. Los valores fuera de ese rango MUST conservar el horizonte anterior sin emitir una consulta con el valor rechazado.

#### Scenario: Valor por defecto

- **Given** un profesor en la pantalla de seguimiento
- **When** la pantalla se carga por primera vez
- **Then** el selector muestra 7 y la lista se consulta con `dias=7`

#### Scenario: Cambio del horizonte

- **Given** el selector en 7
- **When** el profesor ingresa un entero distinto entre 1 y 365 inclusive y lo confirma con Enter o sale del campo
- **Then** la lista se recarga con el nuevo valor de `dias`

#### Scenario: Sin consultas intermedias mientras se edita

- **Given** el selector muestra 7 y la lista se consultó con `dias=7`
- **When** el profesor modifica el texto del selector sin confirmar con Enter ni salir del campo
- **Then** la lista no se vuelve a consultar con valores intermedios

#### Scenario: Horizonte superior al máximo coordinado

- **Given** el selector en 7
- **When** el profesor ingresa un entero mayor que 365 y lo confirma
- **Then** el selector vuelve a mostrar 7
- **And** no se consulta la lista con el valor rechazado

### Requirement: Mostrar el estado vacío (HU 5)

La aplicación SHALL mostrar un mensaje de estado vacío cuando la respuesta no trae alumnos.

#### Scenario: Sin alumnos en seguimiento

- **Given** una respuesta con `items` vacío
- **When** la pantalla termina de cargar
- **Then** se muestra un mensaje de «Sin alumnos en seguimiento»

### Requirement: Mostrar carga y error con reintento (HU 5)

La aplicación SHALL mostrar un indicador de carga mientras se consulta el endpoint y MUST mostrar un error con la acción «Reintentar» cuando la consulta falla, distinguiendo al menos el fallo de acceso (401/403) del fallo genérico (500 o red).

#### Scenario: Carga

- **Given** la consulta está pendiente
- **When** se abre la pantalla
- **Then** se muestra un indicador de carga

#### Scenario: Error de acceso

- **Given** la consulta devuelve 401 o 403
- **When** se resuelve la consulta
- **Then** se muestra un mensaje de acceso denegado o de sesión, con la acción «Reintentar»

#### Scenario: Error genérico

- **Given** la consulta devuelve 500 o falla la red
- **When** se resuelve la consulta
- **Then** se muestra un mensaje de error con la acción «Reintentar»
- **And** no se presenta una lista vacía como si no hubiera alumnos

### Requirement: No ofrecer acciones de edición ni eliminación (HU 5)

La pantalla SHALL ser de solo consulta: MUST NOT ofrecer acciones para editar ni eliminar un alumno o su plan.

#### Scenario: Tabla de solo lectura

- **Given** un profesor en la pantalla de seguimiento
- **When** revisa las filas de la tabla
- **Then** no encuentra acciones de editar ni eliminar

### Requirement: Visibilidad por rol y autorización del backend (HU 5)

La pantalla y su enlace SHALL ser visibles y alcanzables para una sesión con rol Profesor, sin exigir un permiso de frontend adicional. La visibilidad es únicamente de interfaz y la autorización real de cada operación la valida el backend; si la consulta es rechazada, la pantalla MUST informarlo mediante el estado de error de acceso.

#### Scenario: Acceso por rol

- **Given** una sesión con rol Profesor
- **When** abre la pantalla de seguimiento
- **Then** la aplicación la muestra y consulta el endpoint
- **And** el enlace aparece en la navegación del rol

#### Scenario: Sesión sin autorización del backend

- **Given** una consulta que el backend rechaza con 401 o 403
- **When** se resuelve la consulta
- **Then** la pantalla muestra el estado de acceso denegado con la acción «Reintentar»
- **And** no renderiza datos de alumnos

### Requirement: Verificar de forma manual sin tests unitarios (HU 5)

La aplicación SHALL verificarse de forma manual, dado que el equipo no mantiene tests unitarios de frontend.

#### Scenario: Verificación manual

- **Given** el cambio implementado
- **When** se verifica
- **Then** se comprueban manualmente los casos de lista, vacío, carga, error, permisos y selector
- **And** no se crean tests unitarios de frontend
