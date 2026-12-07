# Mejoras al registro de entrenamiento

## ADDED Requirements

### Requirement: Advertir al salir con un entrenamiento en curso

Cuando el Alumno intente salir de «Entrenar» mediante navegación interna con ejercicios o un comentario sin registrar, la interfaz SHALL advertir que el borrador se perderá. Deberá permitir continuar editando o salir y descartar el borrador (HU 8).

#### Scenario: Continuar editando

- **GIVEN** un entrenamiento en curso con series cargadas
- **WHEN** el Alumno intenta ir a «Mi plan» y elige «Seguir editando» en el aviso
- **THEN** permanece en «Entrenar» con los ejercicios, series y comentario que tenía.

#### Scenario: Confirmar la salida

- **GIVEN** un entrenamiento en curso y el aviso de salida visible
- **WHEN** el Alumno elige «Salir y descartar»
- **THEN** abre la sección elegida y, al volver a «Entrenar», el formulario está vacío.

#### Scenario: Salir sin borrador pendiente

- **GIVEN** que el formulario está vacío o el registro ya fue confirmado
- **WHEN** el Alumno navega a otra sección
- **THEN** la navegación continúa directamente.

### Requirement: Confirmar antes de registrar un entrenamiento

Para un formulario válido, la interfaz SHALL pedir confirmación antes de enviar el registro. El diálogo MUST indicar que, una vez registrado, el entrenamiento no se puede modificar ni eliminar. Cancelar conserva lo ingresado. Si el guardado falla, se conserva el borrador y se informa el error (HU 8, RN-23 y RN-24).

#### Scenario: Cancelar la confirmación

- **GIVEN** un formulario válido
- **WHEN** el Alumno pulsa «Finalizar entrenamiento» y luego «Seguir editando»
- **THEN** se cierra el diálogo y el formulario conserva sus datos, sin efectuar el registro.

#### Scenario: Registrar después de confirmar

- **GIVEN** el diálogo de confirmación abierto
- **WHEN** el Alumno pulsa «Registrar entrenamiento»
- **THEN** la interfaz solicita el guardado una sola vez, informa que está en curso y, ante éxito, confirma el registro con la fecha y el plan asignados.

#### Scenario: Corregir un formulario inválido o un rechazo del servidor

- **GIVEN** un formulario inválido o un guardado que el servidor rechaza
- **WHEN** el Alumno intenta finalizar o recibe el rechazo después de confirmar
- **THEN** ve el error en el formulario y conserva lo cargado para corregirlo.

### Requirement: Contraer y expandir la guía y los ejercicios

La interfaz SHALL permitir contraer y expandir la guía del plan y cada tarjeta de ejercicio de manera independiente mediante controles accesibles por teclado. Los controles MUST indicar si la sección está abierta o cerrada. Contraer una sección conserva su selección y sus datos (HU 8, RN-16).

#### Scenario: Contraer la guía

- **GIVEN** que el Alumno seleccionó día y semana
- **WHEN** contrae la guía y luego la expande
- **THEN** vuelve a ver el mismo día, semana, bloques y prescripción.

#### Scenario: Contraer un ejercicio realizado

- **GIVEN** dos ejercicios agregados con series editadas
- **WHEN** contrae una tarjeta
- **THEN** su nombre sigue visible, la otra tarjeta conserva su estado y al reabrir la primera se ven sus series y valores previos.

#### Scenario: Corregir un error en una tarjeta contraída

- **GIVEN** un dato inválido en una tarjeta contraída
- **WHEN** el Alumno intenta finalizar
- **THEN** la tarjeta se abre y el error queda visible para su corrección.
