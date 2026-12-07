# Spec Delta

## ADDED Requirements

### Requirement: Mostrar la acción «Modificar» en el detalle del plan

En el detalle del plan dentro de la ficha del alumno, la aplicación SHALL mostrar la acción «Modificar» únicamente cuando la situación del plan no es `finalizado`, el alumno está activo y la sesión tiene el permiso `plan:editar`. MUST ocultar la acción en cualquier otro caso y MUST NOT presentarla como disponible mientras los permisos se están cargando. (HU 6, RN-12, RN-14, RN-34)

#### Scenario: Plan editable con permiso

- **Given** un plan con situación distinta de `finalizado`, un alumno activo y una sesión con `plan:editar`
- **When** el profesor abre el detalle del plan
- **Then** ve la acción «Modificar»

#### Scenario: Plan finalizado

- **Given** un plan con situación `finalizado`
- **When** el profesor abre su detalle
- **Then** la acción «Modificar» no aparece

#### Scenario: Alumno inactivo

- **Given** un plan vigente de un alumno inactivo o dado de baja
- **When** el profesor abre su detalle
- **Then** la acción «Modificar» no aparece

#### Scenario: Sesión sin permiso

- **Given** una sesión autenticada sin `plan:editar`
- **When** el profesor abre el detalle de un plan editable
- **Then** la acción «Modificar» no aparece

#### Scenario: Permisos en carga

- **Given** que la sesión todavía se está resolviendo
- **When** se monta el detalle del plan
- **Then** «Modificar» no se presenta como disponible hasta conocer los permisos

### Requirement: Precargar el constructor en modo edición

Al elegir «Modificar», la aplicación SHALL abrir el constructor precargado con `fechaDesde`, `cantidadSemanas`, objetivo, comentario, bloques de movilidad y core, cada día con su identidad y las `prescripcionesSemanales`. El campo alumno MUST permanecer fijo y deshabilitado, el control «Copiar de» MUST NOT mostrarse y el título SHALL ser «Modificar plan». (HU 6, RN-34)

#### Scenario: Precarga completa de la estructura

- **Given** un plan vigente con fecha, semanas, objetivo, comentario, movilidad, core, días y prescripciones
- **When** el profesor elige «Modificar»
- **Then** el constructor abre con el título «Modificar plan» y muestra esos valores precargados

#### Scenario: Alumno fijo y sin copia

- **Given** el constructor en modo edición
- **When** el constructor se muestra
- **Then** el campo alumno aparece con el nombre original y deshabilitado
- **And** no se muestra el control «Copiar de»

### Requirement: Enviar la modificación

La aplicación SHALL enviar la modificación con `PUT /api/planes/:planId`, los valores editados y el `id` de cada día existente, sin enviar `alumnoId` ni `numeroPlan`. Al confirmarse, SHALL mostrar «Plan modificado correctamente»; `numeroPlan`, alumno y `fechaRegistro` MUST NOT cambiar. (HU 6)

#### Scenario: Modificación exitosa

- **Given** una edición válida de un plan existente
- **When** el profesor guarda y el backend responde éxito
- **Then** la pantalla muestra «Plan modificado correctamente»
- **And** el plan conserva su `numeroPlan`, su alumno y su `fechaRegistro`

#### Scenario: Sin envíos duplicados

- **Given** que la modificación está pendiente de respuesta
- **When** el profesor intenta guardar de nuevo
- **Then** la solicitud no se vuelve a enviar mientras la anterior está pendiente

### Requirement: Conservar la identidad de los días al reordenar

Al reordenar los días, la aplicación SHALL conservar la identidad original de cada día existente: el mismo `id` viaja con el día. Un día nuevo MUST omitir el `id` y un día eliminado MUST NOT enviarse. (HU 6)

#### Scenario: Reordenar conserva la identidad

- **Given** un plan en edición con días existentes
- **When** el profesor reordena los días
- **Then** cada día mantiene su `id` original en el envío

#### Scenario: Día nuevo sin identidad

- **Given** que el profesor agrega un día nuevo durante la edición
- **When** guarda
- **Then** el día nuevo se envía sin `id`

#### Scenario: Día eliminado

- **Given** que el profesor elimina un día existente
- **When** guarda
- **Then** ese día no se envía en la modificación

### Requirement: Comunicar los errores de la modificación

La aplicación SHALL comunicar los errores sin perder el formulario: un 409 `PLAN_FINALIZADO` y un 409 `PLAN_SOLAPADO` MUST mostrar un mensaje específico; un 400 MUST mostrar los errores por campo; un 403 y un 404 MUST mostrar un mensaje de acceso o de plan no disponible; y un fallo de red o de tiempo de espera MUST mostrar un mensaje que permita reintentar. (HU 6, RN-09, RN-14)

#### Scenario: Plan finalizado en el servidor

- **Given** que el backend responde 409 `PLAN_FINALIZADO`
- **When** el profesor recibe la respuesta
- **Then** la pantalla informa que el plan ya está finalizado y no puede modificarse
- **And** conserva los datos ingresados

#### Scenario: Período solapado

- **Given** que el backend responde 409 `PLAN_SOLAPADO`
- **When** el profesor recibe la respuesta
- **Then** la pantalla informa que el período se solapa con otro plan vigente del alumno
- **And** conserva los datos ingresados

#### Scenario: Error de validación

- **Given** que el backend responde 400 con el detalle por campo
- **When** el profesor recibe la respuesta
- **Then** cada mensaje se muestra junto al campo correspondiente

#### Scenario: Acceso denegado o plan no disponible

- **Given** que el backend responde 403 o 404
- **When** el profesor recibe la respuesta
- **Then** la pantalla informa que no tiene acceso o que el plan no está disponible
- **And** no lo presenta como un error de formato

#### Scenario: Fallo de red o de tiempo de espera

- **Given** que la solicitud falla por conexión o por tiempo de espera
- **When** el profesor recibe el fallo
- **Then** la pantalla informa que no pudo modificarse el plan y permite reintentar sin perder los datos

### Requirement: Cancelar la edición

La aplicación SHALL ofrecer cancelar la edición y MUST volver al detalle del plan sin guardar cambios. (HU 6)

#### Scenario: Cancelar sin guardar

- **Given** el constructor en modo edición con cambios sin guardar
- **When** el profesor pulsa «Cancelar»
- **Then** vuelve al detalle del plan sin guardar los cambios
