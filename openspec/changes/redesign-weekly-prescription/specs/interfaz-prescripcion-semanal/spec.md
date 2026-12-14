# Spec Delta

## Purpose

Define la presentación desktop-first del constructor de plan («Nuevo plan») para que configuración, ejercicios y prescripción semanal entren completos en una pantalla de escritorio, conservando el comportamiento y la validación de HU 1 y RN-01 a RN-07.

## ADDED Requirements

### Requirement: Acciones secundarias en la cabecera

La cabecera SHALL mantener «← Nuevo plan» a la izquierda y agrupar a la derecha los botones `Copiar de`, `Comentario`, `Cancelar` y `Guardar` en una sola línea. `Copiar de` MUST abrir un diálogo con el selector de planes propios y su texto de ayuda; `Comentario` MUST abrir un diálogo con el textarea de «Comentario (opcional)». Cada botón MUST mostrar un indicador visual cuando su campo tenga contenido.

#### Scenario: Abrir y usar Copiar de

- **GIVEN** un profesor en «Nuevo plan» con planes propios disponibles
- **WHEN** pulsa `Copiar de` y elige un plan en el diálogo
- **THEN** el formulario precarga la estructura y las prescripciones del plan elegido
- **AND** el diálogo se cierra y el botón `Copiar de` muestra un indicador visual

#### Scenario: Abrir y usar Comentario

- **GIVEN** un profesor en «Nuevo plan»
- **WHEN** pulsa `Comentario`, escribe un texto y cierra el diálogo
- **THEN** el texto permanece en el formulario y se envía al guardar
- **AND** el botón `Comentario` muestra un indicador visual mientras haya contenido

#### Scenario: Cancelar y Guardar

- **WHEN** el profesor recorre la cabecera por teclado
- **THEN** alcanza `Cancelar` y `Guardar` al final de la fila de acciones
- **AND** `Guardar` conserva su comportamiento de envío

### Requirement: Configuración en una fila compacta

La sección «Configuración» SHALL mostrarse arriba del área principal como una barra compacta de una sola fila en escritorio con los campos `Alumno`, `Objetivo`, `Fecha desde`, `Duración` y `Días`, distribuidos en cinco columnas con separación uniforme. Los controles MUST conservar sus etiquetas, validaciones y comportamiento.

#### Scenario: Barra de configuración en escritorio

- **GIVEN** un profesor con el constructor abierto en un viewport de escritorio
- **WHEN** la pantalla se renderiza
- **THEN** los cinco campos de configuración aparecen en una única fila horizontal debajo de la cabecera
- **AND** la barra ocupa una altura reducida

#### Scenario: Validación de configuración

- **GIVEN** el formulario incompleto
- **WHEN** el profesor intenta guardar
- **THEN** se muestran los mismos mensajes de validación que antes por campo

### Requirement: Área principal en dos columnas

Debajo de la configuración, el constructor SHALL dividir el espacio en dos columnas alineadas arriba: a la izquierda, `Movilidad` y `Core` lado a lado y debajo la barra de días con el bloque de fuerza activo; a la derecha, `Prescripción semanal` con ancho fijo y posición fija al hacer scroll (`sticky`).

#### Scenario: Movilidad y Core lado a lado

- **GIVEN** el constructor en escritorio
- **WHEN** se muestra la columna izquierda
- **THEN** `Movilidad` y `Core` aparecen en dos columnas dentro de la misma fila
- **AND** la barra de días y el bloque `Fuerza · Día X` ocupan todo el ancho debajo

#### Scenario: Columna derecha fija

- **GIVEN** el constructor con contenido que excede el alto de la pantalla
- **WHEN** el profesor hace scroll en la página
- **THEN** la tarjeta de prescripción semanal permanece visible en la columna derecha

### Requirement: Tabla compacta de prescripción semanal

La sección «Prescripción semanal» SHALL mostrar el título, el subtítulo «Igual para todos los ejercicios.» y una tabla compacta con las columnas `Sem`, `Series`, `Cantidad`, `RIR` y `Desc. (s)`. Cada semana MUST ocupar una fila identificada como `S1` a `S12` y cada celda editable MUST contener un input numérico compacto. La tabla MUST envolverse en un contenedor con altura máxima y scroll vertical, manteniendo el encabezado fijo al desplazarse.

#### Scenario: Semanas de la prescripción

- **GIVEN** un plan de seis semanas
- **WHEN** se muestra la prescripción semanal
- **THEN** aparecen seis filas identificadas desde `S1` hasta `S6`
- **AND** cada fila muestra los cuatro campos con sus valores actuales

#### Scenario: Cambio de duración

- **GIVEN** un plan con prescripción semanal visible
- **WHEN** el profesor cambia `Duración` de 4 a 12 semanas
- **THEN** la tabla muestra las filas `S1` a `S12` dentro de la columna derecha
- **AND** la tabla se desplaza internamente sin ensanchar la página ni empujar las otras secciones

### Requirement: Conservar el comportamiento del formulario

La cabecera, la configuración y la prescripción semanal SHALL conservar los nombres de campo, la edición de valores, la validación y los mensajes de error existentes. Cada input de prescripción MUST mantener su nombre accesible descriptivo (`Series de la semana N`, `Cantidad objetivo de la semana N`, `RIR de la semana N`, `Descanso de la semana N`) y MUST marcar `aria-invalid` cuando corresponde.

#### Scenario: Editar valores y enviar

- **GIVEN** una prescripción semanal válida y un comentario cargado
- **WHEN** el profesor modifica series, cantidad objetivo, RIR o descanso y envía el plan
- **THEN** el plan se envía con los valores editados y el comentario

#### Scenario: Valor inválido

- **GIVEN** el profesor ingresa un valor fuera de rango en un campo de una semana
- **WHEN** intenta enviar el plan
- **THEN** la celda de esa semana muestra el mensaje de validación del campo
- **AND** el campo queda marcado como inválido para lectores de pantalla
