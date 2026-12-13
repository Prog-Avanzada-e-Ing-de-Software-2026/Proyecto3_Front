# Design

## Context

El contrato de feature/add-seguimiento del backend devuelve resultados calculados sobre entrenamientos finalizados. El catálogo ya expone búsqueda paginada y unidad del ejercicio.

## Goals / Non-Goals

Reutilizar el panel con alumnoId obligatorio entre /seguimiento y la ficha de Mis alumnos. La autorización permanece en el servidor.

## Decisions

- Resolver el perfil propio con usePerfilAlumno. La ficha pasa alumno.id. Compartir el panel por la interfaz pública de seguimiento evita duplicar pantallas por rol.
- Cada sección monta su query al abrirse. El service usa el cliente api y señal de cancelación. La clave incluye titular, operación y parámetros. El formato de vista queda como estado local.
- GET /seguimiento/asistencias/:alumnoId devuelve fechas e, indicando agruparPor, agrupacion opcional con desde, hasta y cantidad. GET /seguimiento/record/:alumnoId/:ejercicioId devuelve record nullable. GET /seguimiento/evolucion/:alumnoId/:ejercicioId devuelve series, primera y ultima. Los períodos se envían como fechaDesde, fechaHasta y agruparPor (ninguno, semana, mes). El cliente compartido aporta /api.
- Usar el selector existente en vez de descargar el catálogo completo. Mantener el rango aplicado separado del que se está editando. El calendario de Buenos Aires determina los valores iniciales y el día mostrado de cada mejor serie.
- Usar barras y líneas de Recharts en components/charts con los colores del sitio. Cargar la visualización al pedirla, conservar una lista equivalente y usar unidades explícitas, controles etiquetados y navegación por teclado. Dibujar cada punto de evolución con su fecha real.

## Risks / Trade-offs

El backend de seguimiento debe estar disponible en el ambiente. Usar pruebas con el borde HTTP simulado y comprobar ambos accesos, errores, datos nulos, intervalos vacíos, fechas límite y comportamiento responsive.

## Refinamiento de evolución

EvolucionSection conserva la fecha real como etiqueta del eje y pasa al gráfico el intervalo opcional de cada punto. El tooltip usa ese dato al pasar el puntero o navegar al punto con el teclado. En ambos modos muestra las fechas inclusivas cubiertas dentro del filtro. La tabla conserva fecha, cantidad y peso. El resumen toma primera y ultima de la API, incluso si la agrupación tiene un único punto. Deducir los extremos desde el gráfico perdería entrenamientos. Coordinar la entrega con el backend que agrega intervalo y retira variacion.

## Aclaraciones de seguimiento aprobadas

- AsistenciasSection pasa el intervalo completo a tooltipLabel. Se conserva el eje abreviado y no se agregan separadores de años: el tooltip evita ambigüedades, incluso cuando una semana cruza enero, con menor complejidad visual.
- La revisión en móvil detectó recorte del tooltip con ambas fechas. DataChart limita su ancho y permite saltos de línea para conservar el contenido completo dentro del gráfico.
- SeguimientoAlumno compone un SeguimientoInfoButton junto a Récord y Evolución. Reutiliza Button y Dialog, sin dependencias nuevas. El diálogo se abre al pulsar o activar con teclado, permite Cerrar y Escape y devuelve el foco al disparador. El botón conserva un área de interacción de 44 px en móvil.
- La información está disponible antes de elegir ejercicio y durante carga, vacío o error. Explica RN-41 y RN-42 y aclara que elegir peso o cantidad no recalcula las mejores series. No se modifican rutas, hooks ni contratos HTTP.
- Verificar primero con pruebas que fallen: tooltip por puntero y teclado con intervalos entre años, ayuda de ambas consultas, cierre y devolución del foco. Comprobar móvil y escritorio.
- El rendimiento para períodos extensos se posterga según la deuda documentada debajo. No se introducen límites, ventanas ni reducción de puntos en este refinamiento.

## Verificación del refinamiento

- RED: antes de implementar falló la búsqueda de las fechas completas y faltaba el componente de información. GREEN: 193 pruebas en 49 archivos con `yarn test --maxWorkers=2`; 25 pruebas específicas de seguimiento también pasaron.
- `yarn typecheck` y `yarn build`: correctos. El build advierte sobre el tamaño del chunk principal.
- `yarn lint`: sin errores; seis advertencias preexistentes por tamaño de archivos y exportación en PeriodoForm. El test de integración de seguimiento ya superaba el límite antes de este refinamiento.
- `yarn format:check`: detectó 186 archivos, entre ellos un test nuevo corregido después. La comprobación final de Prettier sobre todos los archivos modificados pasa. No se reformatearon archivos ajenos al alcance.
- `openspec validate add-seguimiento-alumno --strict`: correcto.
- Navegador con los componentes reales y datos simulados en una página temporal, retirada al terminar: escritorio y 375 × 812; apertura de ayuda, cierre con Cerrar y Escape, devolución del foco y fechas completas en el gráfico mediante teclado. Las pruebas de componente cubren además el puntero y meses con etiquetas iguales de distintos años. No se verificó contra datos reales del backend.

## Deuda técnica: rendimiento de gráficos

| Campo                  | Detalle                                                                                                                                                                                                                                                                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Título                 | Rendimiento de los gráficos al consultar períodos extensos                                                                                                                                                                                                                                                                    |
| Descripción            | Los gráficos muestran todos los puntos del período consultado y reservan 32 píxeles de ancho por cada uno. Cuando hay muchos registros, pueden tardar más en cargar y resultar incómodos de recorrer en celulares. Aunque solo se vea una parte, se dibujan todos los puntos. Todavía no se midió una pérdida de rendimiento. |
| Estado                 | Registrado                                                                                                                                                                                                                                                                                                                    |
| Categoría              | Rendimiento                                                                                                                                                                                                                                                                                                                   |
| Refactor recomendado   | Medir con 100, 500 y 1.000 puntos en celular y escritorio. Si se detectan demoras, mostrar los puntos por tramos y permitir avanzar o retroceder, conservando todos los registros, la lista, los tooltips y el acceso por teclado. Acordar previamente cualquier límite de consulta o cambio de agrupación.                   |
| Archivos de referencia | src/components/charts/DataChart.tsx; src/features/seguimiento/components/ListaGrafico.tsx; AsistenciasSection.tsx; EvolucionSection.tsx                                                                                                                                                                                       |
| Nivel de urgencia      | 3/9 - Baja: riesgo pendiente de medición, no bloqueante para el MVP                                                                                                                                                                                                                                                           |
| Solución implementada  | -                                                                                                                                                                                                                                                                                                                             |

## Correcciones de revisión

PeriodoForm reutiliza RangoFechasForm para compartir sus campos y su validación con React Hook Form y Zod. El rango editado sigue siendo local al formulario y solo actualiza las consultas al pulsar «Aplicar»; el selector de agrupación conserva su actualización inmediata.

El gráfico de asistencias conserva etiquetas breves y presenta el intervalo completo con año en el tooltip. Se elimina el tamaño mínimo de las barras para que un valor cero no parezca positivo.

### Corrección de etiquetas y visibilidad de ayuda

DataChart usa tooltipLabel como encabezado completo cuando está disponible. Asistencias conserva solo el intervalo completo en el tooltip y la etiqueta abreviada en el eje. Evolución construye su encabezado con la fecha real de la mejor serie y el intervalo, que representan datos distintos. El botón de información se muestra únicamente junto a la consulta activa de Récord o Evolución, sin apertura automática del diálogo y sin exigir un ejercicio seleccionado.
