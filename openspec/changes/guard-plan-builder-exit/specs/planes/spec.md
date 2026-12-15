# Especificación delta: Constructor de planes

## ADDED Requirements

### Requirement: Advertir antes de descartar un plan sin guardar

Al crear o modificar un plan con cambios sin guardar, la interfaz SHALL pedir confirmación antes de salir indicando que se perderá lo cargado (HU 1, HU 6). El aviso MUST ofrecer «Seguir editando» para permanecer con los datos intactos y «Salir y descartar» para concretar la salida.

#### Scenario: Continuar editando

- **GIVEN** un Profesor en el constructor de plan con datos cargados sin guardar
- **WHEN** intenta salir y elige «Seguir editando»
- **THEN** permanece en el constructor con los datos que tenía cargados.

#### Scenario: Confirmar la salida

- **GIVEN** el aviso de salida visible en el constructor de plan
- **WHEN** el Profesor elige «Salir y descartar»
- **THEN** la salida se concreta al destino elegido y, al volver a abrir el constructor para un alta, el formulario está vacío.

### Requirement: Cubrir todas las salidas del constructor de plan

El aviso de salida SHALL mostrarse tanto en las salidas internas de la ficha («Cancelar», la flecha para volver del constructor, «Volver a mis alumnos» y el cambio de pestaña) como en la navegación del enrutador, incluido el atrás del navegador (HU 1, HU 6).

#### Scenario: Salir desde los controles de la ficha

- **GIVEN** un Profesor en el constructor con datos cargados sin guardar
- **WHEN** pulsa «Cancelar», la flecha de volver, «Volver a mis alumnos» o cambia de pestaña
- **THEN** la interfaz muestra el aviso antes de salir.

#### Scenario: Navegar hacia atrás con cambios sin guardar

- **GIVEN** un Profesor en el constructor con datos cargados sin guardar
- **WHEN** usa el atrás del navegador
- **THEN** la interfaz muestra el aviso antes de abandonar la pantalla.

#### Scenario: Salir mientras se guarda

- **GIVEN** un guardado de plan en curso
- **WHEN** el Profesor intenta salir
- **THEN** los controles de salida permanecen deshabilitados y no se abre el aviso.

### Requirement: No advertir sin cambios o después de guardar

La interfaz SHALL concretar la salida sin mostrar el aviso cuando el formulario no tiene cambios respecto de su estado inicial o cuando el plan ya se registró o modificó correctamente (HU 1, HU 6).

#### Scenario: Salir sin cambios

- **GIVEN** un constructor de plan sin cambios respecto de su estado inicial
- **WHEN** el Profesor intenta salir
- **THEN** la salida se concreta sin mostrar el aviso.

#### Scenario: Salir después de guardar

- **GIVEN** un plan registrado o modificado correctamente
- **WHEN** el Profesor intenta salir del constructor
- **THEN** la salida se concreta sin mostrar el aviso.

### Requirement: Considerar la copia de un plan como cambios sin guardar

Cuando el Profesor precarga el constructor desde un plan de origen, la interfaz SHALL considerar esos datos como cambios sin guardar hasta que el plan se registre o se empiece desde cero (HU 1).

#### Scenario: Salir después de copiar un plan

- **GIVEN** un constructor de alta precargado desde un plan de origen sin guardar
- **WHEN** el Profesor intenta salir
- **THEN** la interfaz muestra el aviso de que se perderá lo cargado.

#### Scenario: Empezar desde cero después de copiar

- **GIVEN** un constructor precargado desde un plan de origen
- **WHEN** el Profesor elige «Empezar desde cero» y luego intenta salir sin cargar datos
- **THEN** la salida se concreta sin mostrar el aviso.
