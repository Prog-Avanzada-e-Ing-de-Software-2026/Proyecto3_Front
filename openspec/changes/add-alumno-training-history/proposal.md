# Proposal

## Why

El alumno necesita consultar qué entrenó y qué carga usó la última vez en un ejercicio. Hoy la ruta de Historial solo anuncia que la pantalla estará disponible más adelante.

## What Changes

- Mostrar arriba la consulta de última carga propia (HU 10).
- Ofrecer un selector reutilizable de ejercicios vigentes, con búsqueda por nombre confirmada y paginación. La búsqueda queda inactiva hasta que se envíe un nombre (consulta de HU 26).
- Mostrar debajo una tabla de los entrenamientos propios con rango de fechas, paginación y un detalle por entrenamiento (HU 9, RN-35). La tabla recibe el identificador del alumno para poder reutilizarse en la vista del Profesor.
- Permitir elegir 5, 10, 25 o 50 filas por página en ambos listados, con 10 como valor inicial.
- Resolver el perfil activo del Alumno a partir de su sesión, incluso si carece de profesor asignado (RN-28). El backend valida titularidad, asignación y baja.

## Capabilities

### New Capabilities

- `historial-entrenamientos`: historial propio, detalle y última carga en la experiencia del Alumno.
- `consulta-ejercicios`: búsqueda y selección de un ejercicio vigente del catálogo.

### Modified Capabilities

## Impact

La ruta privada `/historial` usa `GET /api/alumnos/me`, `GET /api/entrenamientos/historial/{alumnoId}` y `GET /api/entrenamientos/{entrenamientoId}` para el listado y el detalle. La consulta superior usa `GET /api/ejercicios` y `GET /api/entrenamientos/ultima-carga/{ejercicioId}`.

El listado de ejercicios admite `categoriaId`, pero Swagger carece de un endpoint para obtener las opciones de categoría. Mientras no exista un contrato para ese listado, el selector ofrecerá búsqueda por nombre y señalará el filtro de categoría como no disponible. El criterio completo de HU 26 queda pendiente de ese contrato.

## Fuera de alcance

Pantalla y selección de alumnos asignados del Profesor, ABM del catálogo, registro de entrenamientos y cambios en el backend.
