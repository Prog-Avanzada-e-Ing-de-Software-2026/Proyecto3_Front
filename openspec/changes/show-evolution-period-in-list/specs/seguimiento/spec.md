# Intervalo en la lista de evolución

## MODIFIED Requirements

### Requirement: Consultar evolución por ejercicio

La interfaz SHALL mostrar la evolución cronológica en lista o gráfico por entrenamiento, semana o mes, con un período editable y obligatorio que por defecto va de seis meses antes hasta hoy. En la lista agrupada SHALL mostrar el intervalo inclusivo de la serie como texto secundario debajo de la fecha real de la mejor serie (HU 13, RN-40–42).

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
- **And** el gráfico muestra el intervalo en el tooltip de los puntos agrupados.

#### Scenario: Leer la fecha y el intervalo de una fila agrupada

- **Given** una consulta que incluye series de una semana o un mes, incluso cuando el filtro solo cubre parte del intervalo
- **When** el usuario elige «Semana» o «Mes» en modo lista
- **Then** cada fila mantiene la fecha real de su mejor serie como dato principal y muestra debajo «Semana» o «Mes» con ambas fechas inclusivas y su año.
- **And** el intervalo de la fila coincide con el del mismo punto en el gráfico.

#### Scenario: Leer una fila sin intervalo

- **Given** una consulta sin agrupamiento o una serie que no informa el intervalo
- **When** el usuario ve esa fila en la lista
- **Then** se muestra la fecha real de la mejor serie sin una etiqueta de intervalo.
