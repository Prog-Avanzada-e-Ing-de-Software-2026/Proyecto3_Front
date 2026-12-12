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
