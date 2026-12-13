# Spec Delta

## Purpose

Define cómo se presentan las asistencias de un alumno por período y agrupamiento, conservando los datos, el orden y la semántica de HU 11 y RN-40.

## ADDED Requirements

### Requirement: Filtros y período aplicado

La sección SHALL conservar los campos Desde y Hasta, el botón de aplicación del rango y el selector de agrupamiento con las opciones Sin agrupar, Semana y Mes. Los controles MUST mostrarse dentro de una superficie del tema, manteniendo etiquetas visibles, validación, foco y comportamiento actuales.

#### Scenario: Aplicar un rango nuevo

- **GIVEN** un rango provisional distinto del consultado
- **WHEN** el usuario aplica el rango
- **THEN** los resultados y el encabezado se actualizan al período aplicado
- **AND** el rango provisional no se muestra como si ya estuviera consultado

#### Scenario: Rango inválido

- **WHEN** el usuario borra un extremo o invierte el rango
- **THEN** la validación existente indica el campo a corregir
- **AND** no se realiza una consulta inválida

### Requirement: Encabezado del registro de actividad

Para una consulta exitosa, la sección SHALL mostrar el período aplicado en formato `dd/mm/aaaa — dd/mm/aaaa` y el total de entrenamientos recibido. El total MUST ser la cantidad de fechas retornadas por la API y MUST conservar la etiqueta singular o plural.

#### Scenario: Total con entrenamientos

- **GIVEN** una consulta exitosa con ocho fechas
- **WHEN** se muestra la sección
- **THEN** el encabezado indica el período aplicado y el total 8
- **AND** usa la etiqueta «Entrenamientos»

#### Scenario: Total en cero

- **WHEN** la consulta exitosa no devuelve fechas
- **THEN** el encabezado muestra el período aplicado y el total 0
- **AND** se conserva el estado vacío existente

#### Scenario: Consulta en curso o con error

- **GIVEN** una consulta previa con resultados
- **WHEN** el usuario aplica otro período y la consulta está pendiente o falla
- **THEN** no se muestran los datos anteriores como si pertenecieran al período nuevo

### Requirement: Registro individual compacto

Sin agrupamiento, la sección SHALL mostrar una fila por cada entrenamiento finalizado dentro de un único contenedor. Cada fila MUST incluir una ficha con el mes abreviado en mayúsculas y el día en dos dígitos, y la fecha completa con día de la semana, día, mes y año en español de Argentina. Las filas MUST ser informativas, no interactivas, y MUST conservar el orden y las fechas repetidas que devuelve la API.

#### Scenario: Fechas individuales

- **GIVEN** dos entrenamientos el mismo día
- **WHEN** se consulta Sin agrupar
- **THEN** aparecen dos filas dentro del mismo contenedor
- **AND** cada fila muestra ficha de calendario y fecha completa
- **AND** no aparece una tilde, el texto «Entrenamiento realizado» ni otro subtítulo redundante

#### Scenario: Fila informativa

- **WHEN** el usuario recorre la lista individual con teclado
- **THEN** las filas no reciben foco ni se comportan como enlaces o botones

### Requirement: Registro agrupado por semana y mes

Con agrupamiento Semana o Mes, la sección SHALL mostrar los intervalos como filas compactas con icono, etiqueta y cantidad. La cantidad MUST usar el valor de la API, diferenciar cero de positivo por color y conservar la etiqueta singular o plural. Los intervalos MUST conservarse en el orden recibido, incluidas las semanas parciales y las cantidades cero.

#### Scenario: Semanas del backend

- **WHEN** se agrupa por Semana
- **THEN** cada fila muestra «Semana del dd/mm/aaaa al dd/mm/aaaa»
- **AND** no muestra numeración de semana ni un subtítulo adicional
- **AND** a la derecha muestra la cantidad con «Entrenamiento» o «Entrenamientos»

#### Scenario: Meses parciales

- **WHEN** se agrupa por Mes
- **THEN** cada fila muestra el nombre del mes y año, el rango real del intervalo y la cantidad
- **AND** no completa artificialmente el mes ni recalcula el rango

#### Scenario: Intervalo sin actividad

- **GIVEN** un intervalo con cantidad cero devuelto por la API
- **WHEN** se muestra el registro agrupado
- **THEN** el intervalo permanece visible
- **AND** la cantidad cero se muestra en color neutro

### Requirement: Gráfico y detalle de fechas

La sección SHALL conservar el selector Lista/Gráfico, el gráfico de barras existente y sus etiquetas abreviadas y tooltips completos. Debajo del registro agrupado o del gráfico, cuando existan fechas, SHALL ofrecer el detalle desplegable «Ver fechas de asistencia (N)» con el registro individual reutilizado. El detalle MUST funcionar con teclado y MUST NOT mostrarse vacío.

#### Scenario: Alternar Lista y Gráfico

- **WHEN** el usuario alterna Lista y Gráfico en Semana o Mes
- **THEN** el gráfico conserva datos, eje, tooltips y cantidad total
- **AND** el formato Lista muestra el registro agrupado compacto

#### Scenario: Detalle desplegable

- **GIVEN** un agrupamiento con fechas individuales
- **WHEN** el usuario expande «Ver fechas de asistencia (N)»
- **THEN** ve el registro compacto con todas las fechas, incluidas las repetidas
- **AND** el summary refleja el estado abierto o cerrado
- **AND** puede operarlo con teclado

#### Scenario: Sin agrupamiento

- **WHEN** el agrupamiento es Sin agrupar
- **THEN** no aparece el selector Lista/Gráfico ni un detalle desplegable
- **AND** se muestra únicamente el registro individual

### Requirement: Sin cambios en datos ni comportamiento funcional

El rediseño SHALL conservar consultas, permisos, períodos inclusivos, mensajes de carga, error y reintento, estado vacío y los tres agrupamientos. Las fechas MUST formatearse sin desplazamientos de zona horaria y los intervalos MUST provenir de la API sin reconstrucción local.

#### Scenario: Fechas cercanas a medianoche

- **GIVEN** una fecha individual cercana a medianoche argentina o un día ISO de calendario
- **WHEN** se muestra en el registro
- **THEN** el día, mes, año y día de semana corresponden al valor correcto
- **AND** no se produce un corrimiento de fecha

#### Scenario: Seguimiento propio y del profesor

- **GIVEN** una sesión de Alumno o de Profesor asignado
- **WHEN** se abre Asistencias
- **THEN** se muestra el mismo diseño con los datos y permisos del alumno correspondiente
