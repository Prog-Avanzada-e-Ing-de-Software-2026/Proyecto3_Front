## Purpose

Permitir al alumno y al profesor asignado consultar asistencias, récord histórico y evolución de los entrenamientos finalizados.

## ADDED Requirements

### Requirement: Consultar al alumno correspondiente

El sistema SHALL abrir el seguimiento propio para el alumno y el del titular elegido en Mis alumnos para el profesor, incluso si el asignado está inactivo (HU 11–13, RN-34 y RN-35).

#### Scenario: Abrir otra ficha

- **Given** un profesor que consultó a un titular
- **When** abre Seguimiento de otro asignado
- **Then** ve solo los resultados del alumno elegido.

#### Scenario: Esperar el perfil y gestionar errores

- **Given** un alumno que entra a Seguimiento
- **When** se resuelve su perfil
- **Then** ve un indicador de carga y luego su propio seguimiento.
- **And** una sesión vencida sigue el flujo de sesión, una denegación muestra falta de acceso y un fallo recuperable permite reintentar.

### Requirement: Consultar asistencias por período

La interfaz SHALL exigir un período inclusivo válido, precargado desde un mes antes hasta hoy en Argentina, y mostrar una fecha por entrenamiento finalizado. Semana y mes SHALL ofrecer conteos como lista o gráfico y fechas en un detalle desplegable (HU 11, RN-40).

#### Scenario: Ver semanas con cero

- **Given** dos entrenamientos el mismo día y una semana sin asistencias
- **When** se elige agrupar por semana
- **Then** aparecen ambos conteos, incluido el cero, y el detalle conserva las dos asistencias.

#### Scenario: Período vacío o inválido

- **Given** las fechas precargadas
- **When** se aplica un rango sin asistencias
- **Then** se informa que no hubo entrenamientos.
- **And** al borrar una fecha o invertir el rango se indica el campo a corregir antes de consultar.

### Requirement: Consultar récord histórico

El sistema SHALL permitir buscar un ejercicio por nombre y mostrar la fecha, cantidad en su unidad y peso de la mejor serie histórica que determina la API (HU 12, RN-41 y RN-42).

#### Scenario: Seleccionar un ejercicio

- **Given** un ejercicio seleccionado del catálogo
- **When** se consulta su récord
- **Then** se muestra la mejor serie histórica o se informa que nunca se realizó.
- **And** se distingue un ejercicio que dejó de estar disponible.

### Requirement: Identificar el intervalo de asistencias en el gráfico

La interfaz SHALL conservar el eje abreviado y mostrar una sola vez las fechas completas inclusivas en el tooltip de asistencias agrupadas, sin repetir el intervalo abreviado ni agregar separadores de años (HU 11, RN-40).

#### Scenario: Distinguir años y períodos que cruzan enero

- **Given** intervalos semanales o mensuales de distintos años, incluso una semana que cruza enero
- **When** se consulta un punto con el puntero o el teclado
- **Then** el tooltip muestra ambas fechas con día, mes y año, aunque las etiquetas abreviadas coincidan.

### Requirement: Explicar las consultas de seguimiento

La interfaz SHALL mostrar únicamente el botón de información de la consulta activa, Récord o Evolución, incluso sin ejercicio seleccionado o sin resultados. En Asistencias MUST NOT mostrar esos botones. El diálogo SHALL abrirse solo al activar el botón, sin apertura automática al entrar a la sección (HU 12–13, RN-41 y RN-42).

#### Scenario: Consultar la explicación de récord

- **Given** la navegación de seguimiento
- **When** se pulsa el botón de información de récord
- **Then** se explica que es la mejor serie de todo el historial finalizado, priorizando peso y luego cantidad; sin peso positivo, cantidad; en empate total, la más antigua.

#### Scenario: Consultar la explicación de evolución

- **Given** la navegación de seguimiento
- **When** se pulsa el botón de información de evolución
- **Then** se explica que toma la mejor serie de cada entrenamiento finalizado del período o de cada intervalo agrupado, junto con el criterio de selección y las unidades.
- **And** se aclara que cambiar la medida del gráfico no cambia las mejores series seleccionadas.

#### Scenario: Abrir y cerrar la información con teclado

- **Given** el foco en uno de los botones de información
- **When** se activa con el teclado y se cierra con Escape o Cerrar
- **Then** se presenta un diálogo identificado, se cierra y el foco vuelve al botón que lo abrió.

### Requirement: Consultar evolución por ejercicio

La interfaz SHALL mostrar la evolución cronológica en lista o gráfico por entrenamiento, semana o mes, desde seis meses antes hasta hoy por defecto, con un período editable y obligatorio (HU 13, RN-40–42).

#### Scenario: Medida inicial del gráfico

- **Given** las mejores series del ejercicio seleccionado
- **When** se abre el gráfico de evolución
- **Then** se presenta el peso si hay alguna carga positiva y la cantidad si todas las cargas son cero o ausentes.
- **And** cambiar la medida mantiene las mismas mejores series y los mismos extremos.

#### Scenario: Comparar los extremos reales

- **Given** varias sesiones en una misma semana
- **When** se agrupan las mejores series por semana
- **Then** aparece la mejor serie de esa semana y dos títulos, «Mejor serie del primer entrenamiento» y «Mejor serie del último entrenamiento», cada uno con la fecha, cantidad y peso del entrenamiento correspondiente, sin diferencia numérica.

#### Scenario: Registros insuficientes

- **Given** un período válido para el ejercicio
- **When** se obtiene una sola mejor serie de una única sesión o ninguna sesión
- **Then** se muestra la misma mejor serie en ambos extremos en el primer caso y un mensaje de período sin registros en el segundo.
- **And** se distingue la ausencia de peso de un peso igual a cero.

#### Scenario: Identificar un punto agrupado

- **Given** puntos semanales o mensuales en el gráfico
- **When** el usuario pasa el puntero sobre un punto o lo selecciona con el teclado
- **Then** el tooltip SHALL identificar la parte de la semana o mes comprendida dentro del filtro, con ambas fechas inclusivas, junto con la mejor serie.
- **And** el indicador solo aparece en el tooltip de puntos agrupados.
