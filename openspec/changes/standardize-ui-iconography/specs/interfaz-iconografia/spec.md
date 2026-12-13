# Spec Delta

## Purpose

Define cómo se representan visualmente las acciones existentes de la interfaz mediante iconos coherentes y accesibles, sin modificar su comportamiento funcional.

## ADDED Requirements

### Requirement: Correspondencia estable entre acción e icono

Cada acción de la interfaz SHALL representarse con el mismo icono funcional en todas las pantallas donde aparece, usando exclusivamente Lucide React y un trazo uniforme. Las excepciones SHALL justificarse y documentarse.

#### Scenario: Misma acción en dos listados

- **GIVEN** una acción de modificar disponible en la nómina de alumnos y en la nómina de profesores
- **WHEN** el usuario recorre ambas nóminas
- **THEN** la acción de modificar se identifica con el mismo icono en las dos

#### Scenario: Acción eliminada y baja de persona

- **GIVEN** una eliminación de un elemento de catálogo o de un plan
- **WHEN** el usuario abre la acción destructiva
- **THEN** la interfaz usa el icono de eliminación y no el de baja de una persona
- **AND** la baja de un alumno o profesor conserva el icono de baja correspondiente

### Requirement: Acciones de listados compactas y accesibles

Las acciones secundarias repetitivas de tablas y listados SHALL presentarse como botones exclusivamente icónicos de tamaño compacto, con nombre accesible que identifique la acción y la entidad de la fila cuando haga falta distinguirla. El área interactiva SHALL conservar al menos 44 × 44 px y un foco visible.

#### Scenario: Acción icónica en una fila

- **WHEN** el usuario navega por teclado hasta una acción icónica de una fila
- **THEN** el control recibe foco visible
- **AND** un lector de pantalla anuncia la acción y la entidad, por ejemplo «Modificar a Ana Pérez»
- **AND** el control puede activarse con teclado

#### Scenario: Ayuda contextual de un botón icónico

- **WHEN** el usuario señala con el puntero o enfoca con teclado un botón exclusivamente icónico
- **THEN** la interfaz ofrece una ayuda breve del significado de la acción
- **AND** la ayuda no intercepta clics ni agrega una parada de tabulación adicional

#### Scenario: Ancho limitado de la tabla

- **GIVEN** una tabla con muchas columnas o una pantalla angosta
- **WHEN** se muestran las acciones de una fila
- **THEN** las acciones se agrupan de forma compacta y uniforme
- **AND** la tabla conserva su estrategia de desplazamiento sin desbordar la página

### Requirement: Texto visible en acciones principales y de confirmación

Las acciones primarias, los envíos de formulario, las cancelaciones relevantes, las confirmaciones y la navegación SHALL conservar texto visible junto al icono. El texto SHALL mantenerse en acciones poco reconocibles o críticas cuando la iconografía sola no alcance.

#### Scenario: Guardar un formulario principal

- **WHEN** el usuario completa un formulario de alta o edición
- **THEN** la acción de guardar muestra el texto «Guardar» acompañado de un icono
- **AND** el estado pendiente conserva un texto equivalente

#### Scenario: Confirmación de una operación crítica

- **WHEN** el usuario confirma una baja, una reactivación o una eliminación
- **THEN** el botón de confirmación conserva su texto
- **AND** no se reemplaza por un icono aislado

#### Scenario: Navegación principal

- **WHEN** el usuario recorre la navegación de cualquier rol
- **THEN** cada destino muestra un icono y su texto
- **AND** se conservan rutas, orden, agrupación y condiciones de visibilidad

### Requirement: Semántica visual y de color

Los iconos SHALL respetar la paleta de HercFit y usar color neutro salvo que la acción tenga una semántica de peligro o éxito. El significado de una acción MUST NOT depender únicamente del color.

#### Scenario: Acción destructiva

- **WHEN** se muestra una acción de eliminación o una baja
- **THEN** el icono usa el color semántico de peligro con contraste suficiente
- **AND** el nombre accesible y el texto disponible comunican la acción sin depender del color

#### Scenario: Reactivación o confirmación de éxito

- **WHEN** se muestra una reactivación o una confirmación de éxito
- **THEN** el icono usa el color de éxito acordado cuando corresponde
- **AND** el mensaje textual conserva su significado

### Requirement: Iconos en estados y feedback

Los estados vacíos, las búsquedas sin resultados, los errores y las confirmaciones de éxito SHALL incorporar un icono apropiado reutilizando los componentes de feedback existentes. Los mensajes, controles de reintento y semántica textual SHALL mantenerse.

#### Scenario: Búsqueda sin resultados

- **WHEN** una búsqueda no devuelve coincidencias
- **THEN** el estado muestra un icono asociado a la ausencia de resultados
- **AND** conserva el título, la descripción y la acción de limpiar o reintentar existentes

#### Scenario: Error al cargar datos

- **WHEN** falla la carga de un listado
- **THEN** el aviso de error muestra un icono coherente con la advertencia
- **AND** conserva el mensaje y el control de reintento disponibles

### Requirement: Sin cambios funcionales

La iconografía SHALL ser una mejora de presentación. Las operaciones disponibles, sus condiciones por estado, los permisos, las peticiones, las mutaciones, las invalidaciones de caché, los mensajes y las confirmaciones MUST permanecer sin cambios.

#### Scenario: Condiciones de una acción de estado

- **GIVEN** un alumno o profesor activo y otro dado de baja
- **WHEN** se muestran sus acciones
- **THEN** cada uno conserva exactamente las acciones que tenía antes del cambio
- **AND** la baja y la reactivación siguen disparando las mismas operaciones y confirmaciones

#### Scenario: Regresión de una pantalla sin cambios

- **WHEN** el usuario recorre una pantalla no incluida en el relevamiento iconográfico
- **THEN** su comportamiento, textos e interacciones permanecen iguales

### Requirement: Consistencia de tamaño y estilo

Los iconos SHALL usar un grosor uniforme y tamaños coherentes según su contexto: compactos en acciones de listados y botones, mayores en navegación y estados vacíos. Los iconos acompañados de texto SHALL ser decorativos para no duplicar el anuncio accesible.

#### Scenario: Icono junto a texto visible

- **WHEN** un botón muestra icono y texto
- **THEN** el icono se oculta a las tecnologías de asistencia
- **AND** el nombre accesible proviene del texto visible

#### Scenario: Indicador de carga existente

- **GIVEN** una pantalla que ya comunica carga con un texto
- **WHEN** se aplica la estandarización
- **THEN** no se agrega un segundo indicador de carga
- **AND** el indicador de giro se reserva para donde ya corresponde
