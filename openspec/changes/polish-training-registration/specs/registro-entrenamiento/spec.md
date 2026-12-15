# Presentación del registro de entrenamiento

## ADDED Requirements

### Requirement: Búsqueda por nombre en el selector de ejercicios

El selector compartido SHALL presentar la búsqueda por nombre y omitir el aviso «Filtro por categoría no disponible» (HU 8 y HU 10).

#### Scenario: Usar el selector de ejercicios

- **GIVEN** un Alumno que abre el selector de ejercicios
- **WHEN** el selector aparece y el Alumno busca por nombre
- **THEN** puede ingresar el nombre, consultar y seleccionar de los resultados sin ver el aviso sobre el filtro de categoría.

### Requirement: Orientación cuando todavía no hay ejercicios

Una vez disponible el formulario, «Ejercicios realizados» SHALL mostrar un estado vacío visible cuando no haya ejercicios añadidos. El mensaje MUST explicar cómo agregar el primero desde la guía o el catálogo y presentar una acción visible para abrir el catálogo (HU 8, RN-16 y RN-23).

#### Scenario: Empezar con la lista vacía

- **GIVEN** un Alumno con plan vigente que entra en «Entrenar»
- **WHEN** el formulario está disponible con la lista vacía
- **THEN** «Ejercicios realizados» muestra «Todavía no agregaste ejercicios», indica ambos orígenes y permite abrir el catálogo desde «Agregar del catálogo».

#### Scenario: Agregar y quitar el primer ejercicio

- **GIVEN** una lista vacía con el mensaje de orientación
- **WHEN** el Alumno agrega un ejercicio desde la guía o el catálogo y luego lo quita
- **THEN** el mensaje cede su lugar a la tarjeta al agregarla y vuelve a aparecer al quitarla.

### Requirement: Identificación visual de la guía y de los ejercicios

La interfaz SHALL identificar «Guía del plan» y «Ejercicios realizados» mediante iconos distintos junto a sus encabezados y MUST conservar nombres accesibles para ambas secciones (HU 8).

#### Scenario: Reconocer ambas secciones

- **GIVEN** el formulario habilitado
- **WHEN** el Alumno ve los encabezados en móvil o escritorio
- **THEN** aparecen un icono de plan y uno de ejercicios junto a sus títulos, incluso con la guía plegada o la lista vacía.

## MODIFIED Requirements

### Requirement: Contraer y expandir la guía y los ejercicios

La interfaz SHALL permitir plegar y desplegar la guía y cada ejercicio de forma independiente mediante controles accesibles por teclado que indiquen su estado. La guía empieza plegada en móvil y desplegada en la vista lateral de escritorio. «Completado» MUST plegar la tarjeta del ejercicio con el mismo efecto que el control de pliegue. Plegar conserva selecciones y datos (HU 8, RN-16 y RN-23).

#### Scenario: Estado inicial de la guía según el tamaño de pantalla

- **GIVEN** un Alumno que abre «Entrenar» con un plan vigente
- **WHEN** el formulario aparece por primera vez
- **THEN** la guía empieza plegada en móvil y desplegada en la vista lateral de escritorio, con un control que indica el estado y permite cambiarlo.

#### Scenario: Contraer la guía

- **GIVEN** que el Alumno seleccionó día y semana
- **WHEN** contrae la guía y luego la expande
- **THEN** vuelve a ver el mismo día, semana, bloques y prescripción.

#### Scenario: Contraer un ejercicio realizado

- **GIVEN** dos ejercicios agregados con series editadas
- **WHEN** el Alumno contrae una tarjeta con el control de pliegue o con «Completado»
- **THEN** queda una tarjeta compacta con su nombre y un control para reabrirla, la otra conserva su estado y al reabrir la primera se ven sus series y valores previos.
- **AND** la acción mantiene el entrenamiento en edición y el foco queda en un control visible de la tarjeta cuando se usa «Completado».

#### Scenario: Corregir un error en una tarjeta contraída

- **GIVEN** un dato inválido en una tarjeta contraída
- **WHEN** el Alumno intenta finalizar
- **THEN** la tarjeta se abre y el error queda visible para su corrección.

### Requirement: Última carga de un ejercicio

Al agregar un ejercicio, la interfaz SHALL ofrecer un control visible «Ver última carga» con el detalle plegado. Al abrirlo, MUST mostrar la fecha y todas las series de la última carga disponible, o informar carga en curso, ausencia de registros o error. El control permite volver a plegar el detalle y la edición de series permanece disponible (HU 8 y HU 10).

#### Scenario: Mostrar la carga previa

- **GIVEN** un ejercicio con carga previa
- **WHEN** se agrega desde la guía o el catálogo
- **THEN** «Ver última carga» indica que el detalle está plegado y la fecha y las series previas quedan fuera de la vista.
- **AND** al abrirlo se muestran la fecha, las cantidades y los pesos disponibles de todas las series, y al pulsar «Ocultar última carga» vuelve a plegarse conservando las series del formulario.

#### Scenario: Última carga ausente o inaccesible

- **GIVEN** un ejercicio recién agregado
- **WHEN** el Alumno abre «Ver última carga» y la consulta sigue en curso, devuelve que nunca fue realizado o falla
- **THEN** el detalle informa el estado correspondiente y permite seguir cargando series.
