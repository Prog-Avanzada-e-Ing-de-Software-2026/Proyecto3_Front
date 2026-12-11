# Design

## Context

Ver [proposal.md](proposal.md) para la motivación y [specs/gestion-alumnos/spec.md](specs/gestion-alumnos/spec.md) para el comportamiento. La ruta `/alumnos` ya existe en la navegación de Administrador y hoy monta una sección pendiente. La API usa la cookie de sesión y ya expone nómina, alta, edición, asignación, baja y reactivación; el contrato se verificó contra `Proyecto3_Back` (`develop`, `da765fc`) y el Swagger local (`http://localhost:3000/api/docs`).

La nómina devuelve `Page<AlumnoNomina>` sin `total`, con `activo` booleano y `profesorAsignado` como `{ id, nombre } | null`. La edición se precarga desde esa misma fila porque no existe un endpoint de detalle. La fecha de ingreso de la nómina llega en ISO-8601 con zona. `Profesor.estado` sigue siendo `'activo' | 'baja'`; no se confunde con el booleano del Alumno.

## Goals / Non-Goals

**Goals:** habilitar una única pantalla administrativa de Alumnos, reutilizar las primitivas y los patrones ya aprobados en `profesores`, mantener el contrato y las reglas en el backend, y resolver la invalidación cruzada mínima entre Alumnos y Profesores.

**Non-Goals:** CRUD de Profesores, cambios de permisos o autenticación, endpoints nuevos, detalles de implementación del backend, pruebas automatizadas nuevas y refactorizaciones de rutas o providers.

## Decisions

### 1. Una pantalla y diálogos, siguiendo `profesores`

`/alumnos` monta `AlumnosPage`, que compone filtros, nómina, paginación y los diálogos de alta/edición, asignación y confirmación de estado. Se reutilizan `Table`, `Pagination`, `usePagination`, `Field`, `Input`, `Select`, `Textarea`, `Alert`, `EmptyState`, `LoadingCard`, `QueryFailure`, `Dialog` y `ConfirmationDialog`. Los componentes propios viven en `src/features/alumnos/components/`:

| Archivo | Responsabilidad |
|---|---|
| `AlumnosFilters.tsx` | Búsqueda y filtros de la nómina |
| `AlumnosTable.tsx` | Filas, columnas, estado y acciones por fila |
| `AlumnoForm.tsx` | Alta y edición en un solo diálogo |
| `AssignProfesorDialog.tsx` | Selección y confirmación de asignación/reasignación |
| `AlumnoEstadoAction.tsx` | Baja y reactivación con confirmación |
| `alumno-errors.ts` | Traducción de `ApiError` a campos y mensajes |

Se descarta una página por operación: la HU 25 define una sola pantalla para ubicar al Alumno y operar sobre él, y `docs/navegacion.md` confirma ese destino. Se descarta un CRUD genérico: las seis operaciones tienen contratos y estados distintos y el repositorio no usa esa abstracción.

La tabla muestra la fecha de ingreso y las observaciones. La fecha sigue a `ProfesoresTable`; las observaciones se muestran porque la HU 25 actualizada las incorpora a la nómina y, cuando la API devuelve `null`, la celda informa «Sin observaciones». El texto se envuelve dentro de un ancho acotado para no romper la tabla. La tabla de Profesores no tiene esa columna porque el modelo de Profesor no las admite.

### 2. Contrato y tipos en la feature `alumnos`

`types.ts` agrega `AlumnoNomina`, `AlumnosNominaPage`, `ListAlumnosNominaParams`, `AlumnoInput`, `CreateAlumnoInput`, `AlumnoResult` y los resultados de asignación/reactivación. Los nombres de campo se copian del backend (`fechaIngreso`, `numeroDocumento`, `profesorAsignado`, `activo`). Los filtros booleanos de la nómina viajan como `'true' | 'false'` y se omiten cuando no se aplican.

`api/alumnos.service.ts` agrega funciones explícitas y usa el cliente compartido `api`:

- `getAlumnosNomina(params, signal)`
- `createAlumno(input)`
- `updateAlumno(id, input)`
- `assignProfesor(id, profesorId)`
- `deactivateAlumno(id)`
- `reactivateAlumno(id)`

El service no administra caché, no muestra mensajes y no inventa un detalle de Alumno. Se descarta crear una instancia Axios propia o un cliente por operación.

### 3. Selector público de Profesores

`ProfesorSelector` vive en `src/features/profesores/components/` y se publica desde `src/features/profesores/index.ts`, que es la API pública mínima de la feature, junto con el tipo `ProfesorSeleccionado`. Recibe el Profesor seleccionado, un callback y un estado opcional de error; no ejecuta mutaciones. Internamente usa `useProfesores({ nombre, estado: 'activo', page, limit: 10 })`, con búsqueda por nombre, resultados paginados de diez en diez y estados de carga, error y vacío. La selección se expresa con botones que reflejan el elegido; no se usa un `Select` porque la lista es remota y paginada.

Se descarta duplicar la consulta de Profesores dentro de `alumnos` —rompería el límite de la feature y el contrato de `GET /profesores`— y se descarta un selector genérico sin conocimiento del dominio. `alumnos` importa solo el export público, nunca archivos internos de `profesores`.

### 4. Formulario de alta y edición

Un único `AlumnoForm` recibe un `AlumnoNomina` opcional. El esquema Zod es la única fuente de validación y replica el contrato: nombre no vacío, DNI de 7 u 8 dígitos sin separadores, teléfono de 7 a 15 dígitos con separadores admitidos, fecha de nacimiento calendario, email válido, fecha de ingreso opcional y observaciones opcionales. El alta extiende el esquema con `profesorId` entero positivo.

- **Profesor:** obligatorio en el alta mediante `ProfesorSelector`; en la edición se muestra como dato de solo lectura y no se envía.
- **Fecha de ingreso:** en el alta queda vacía para que el servidor aplique el momento del alta; en la edición se precarga desde la nómina en un `datetime-local` local. Si se deja vacía o no se modifica respecto del valor registrado, se omite del cuerpo para conservar el instante exacto y evitar truncarlo; si se modifica, se convierte a ISO con la hora local.
- **Observaciones:** se recortan; vaciarlas se envía como `null` para eliminarlas, mientras que un texto se envía tal cual.
- **Envío:** se deshabilita mientras la mutación está pendiente y un ref evita envíos duplicados. El diálogo solo se cierra con éxito; un rechazo conserva los valores y muestra el error.
- **Errores:** los `400` se asocian por `campo`; `ALUMNO_DOCUMENTO_DUPLICADO` se asigna a `numeroDocumento` y `USUARIO_DUPLICADO` a `email`; `PROFESOR_INACTIVO` y `PROFESOR_NO_ENCONTRADO` se muestran en el nivel del formulario.

Se descarta un formulario separado para alta y edición: comparten casi todos los campos y el repositorio ya usa el patrón compartido en Profesores. Se descarta precargar la fecha de ingreso vacía en la edición como hace `ProfesorForm`: la HU 18 la enumera como dato modificable y la nómina la expone. Si el formulario supera el objetivo de ~150 líneas, se extraen los campos comunes a un subcomponente presentacional dentro de la misma feature, sin crear una capa nueva.

### 5. Asignación y reasignación

`AssignProfesorDialog` se abre desde la fila activa. Muestra el Profesor actual —o «Sin profesor asignado»— y el selector de Profesores activos. La confirmación se habilita solo cuando hay un Profesor elegido distinto del actual; así se evita una operación sin efecto. La mutación usa `PUT /alumnos/:id/profesor` y no es optimista. Un `409` de Alumno o Profesor inactivo, o de conflicto concurrente, se comunica dentro del diálogo y refresca la nómina.

No se usa React Hook Form para una única selección: el estado local y el botón deshabilitado expresan la validación sin agregar un esquema trivial. Se descarta un diálogo de confirmación adicional: el propio diálogo ya muestra el estado actual y el elegido antes de enviar.

### 6. Baja y reactivación

`AlumnoEstadoAction` reutiliza `ConfirmationDialog` con el patrón de `ProfesorEstadoAction`. La baja solo se ofrece a Alumnos activos e informa que se conservan planes, entrenamientos y asignación, y que la cuenta deja de habilitar el acceso. La reactivación solo se ofrece a Alumnos dados de baja e informa que se habilita la cuenta existente y que el Profesor se conserva solo si sigue activo.

La nómina no expone el estado del Profesor asignado, por lo que la confirmación no puede anticipar si se conservará: se usa el texto condicional de la especificación en lugar de consultar un detalle inexistente o prometer un resultado. La baja responde `204` sin cuerpo y usa un mensaje fijo de éxito; la reactivación usa el `mensaje` del servidor. Ambas mutaciones usan `retry: false` y no actualizan la caché de forma optimista.

### 7. Consultas, claves e invalidación

- Nómina: `['alumnos', 'nomina', { nombre, activo, conProfesor, page, limit }]`, con el nombre recortado y los filtros vacíos omitidos. Usa `keepPreviousData` para no parpadear al paginar o filtrar.
- Se conservan las familias existentes `['alumnos', 'asignados', ...]` y `['alumnos', 'perfil']`.
- Mutaciones de Alumno: invalidan `['alumnos']` en éxito. Además, el alta, la asignación, la baja y la reactivación invalidan `['profesores']` porque cambian la cantidad de alumnos activos asignados.
- Dirección inversa: `useDeactivateProfesor` invalida `['alumnos']` porque el backend deja a los alumnos sin Profesor; `useUpdateProfesor` también, porque la nómina muestra el nombre del Profesor. Es el cambio mínimo fuera de la feature, justificado por el dato compartido. `useReactivateProfesor` no cambia asignaciones y no requiere invalidación cruzada.
- Ante un `404`, `409` o conflicto de estado se invalida la familia afectada para mostrar el estado real del servidor. No se actualiza la caché a mano ni se reintentan escrituras.
- Si una página queda fuera de rango tras una mutación, la pantalla vuelve a la última página disponible mediante un efecto sobre `totalPages`, sin escribir estado durante el render.

Se descarta invalidar todas las queries de la aplicación: el costo de refetch sería innecesario y el alcance se limita a las familias afectadas. Se descarta una fábrica de claves global: el repositorio usa arrays por familia y no hay reutilización suficiente.

### 8. Ruta, rol y permisos de interfaz

`App.tsx` mapea `/alumnos` a `AlumnosPage` dentro del grupo de Administrador ya existente. No se toca `RequireRole`, la navegación ni los guards. No se agregan comprobaciones por acción: la pantalla es exclusiva del rol y la API autoriza cada operación; ocultar botones por permiso no reemplaza esa autorización.

`src/permissions/permissions.ts` no incluye `alumno:consultar-nomina`, que sí existe en el catálogo del backend. No se usa para esta pantalla porque no se filtra por permiso; se reporta para una sincronización separada. El backend tampoco asigna `alumno:eliminar` a Administrador en la carga inicial, por lo que la baja responderá `403` hasta que el permiso se conceda; es una dependencia de verificación, no un comportamiento a inventar desde el frontend.

### 9. Responsive y accesibilidad

La tabla conserva todas las columnas con desplazamiento horizontal en móvil y las acciones se envuelven sin romper la fila. Los filtros se apilan en una columna y pasan a dos o tres columnas en escritorio. Los diálogos usan el ancho disponible, `max-h` con scroll y devuelven el foco al disparador al cerrarse.

Se mantienen `caption` en la tabla, etiquetas asociadas a cada control, `aria-invalid` y `aria-describedby` en los campos con error, foco visible, navegación por teclado y anuncios de estado con `role="status"` o `role="alert"`. La confirmación usa el diálogo de alerta nativo de Radix. Los textos visibles son en español y los identificadores conservan la regla de acción en inglés y término de dominio sin traducir.

### 10. Estrategia de pruebas

El criterio acordado para estas HU es **Sistema (manual)**: no se agregan pruebas automatizadas nuevas sin autorización. Esto difiere de `AGENTS.md` §8 y de la regla de `tasks` de OpenSpec, que esperan una prueba asociada; se registra como excepción explícita y debe confirmarse al aprobar la planificación. No se simula cumplimiento: cada tarea declara la evidencia manual o el comando que la verifica, y las suites existentes se conservan y se ejecutan.

Cada escenario de la especificación se recorre en un ambiente de prueba con backend y datos no productivos, sin datos personales reales. Al cierre se ejecutan `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `yarn build`, y se reporta el resultado real. La regresión cubre la nómina y el acceso del Profesor a sus alumnos, y los planes y entrenamientos permanecen sin cambios tras asignar, dar de baja o reactivar.

## Risks / Trade-offs

- **El Administrador inicial no tiene `alumno:eliminar`** → la baja devolverá `403`. Mitigación: reportarlo y conceder el permiso por el procedimiento administrativo antes de la prueba manual; no se modifica el backend en este cambio.
- **Sesión con permisos anteriores a la reconciliación del seed** → la nómina o el selector pueden responder `403`. Mitigación: ejecutar la carga inicial vigente y volver a iniciar sesión antes de probar.
- **La nómina no informa el estado del Profesor** → la reactivación no puede anticipar si conservará la asignación. Mitigación: usar el texto condicional aprobado y mostrar el resultado real tras refrescar.
- **Edición sin endpoint de detalle** → los datos precargados pueden quedar desactualizados. Mitigación: el servidor revalida y devuelve `404`/`409`; la nómina se refresca y el formulario conserva lo ingresado.
- **Nombre del Profesor embebido en la nómina** → una edición de Profesor dejaría el nombre anterior. Mitigación: invalidar `['alumnos']` desde `useUpdateProfesor` y `useDeactivateProfesor`.
- **Página fuera de rango tras una baja** → la tabla quedaría vacía. Mitigación: volver a la última página disponible con un efecto, sin estado durante el render.
- **Fechas y zona horaria** → `datetime-local` no lleva zona y la fecha de nacimiento es solo día. Mitigación: convertir la fecha de ingreso local a ISO al enviar y mostrarla con `formatFechaArgentina`; mostrar la fecha de nacimiento desde el texto `YYYY-MM-DD` sin construir un instante.
- **Excepción de pruebas** → el cambio no tendrá la cobertura automatizada que el repositorio suele exigir. Mitigación: dejarla explícita, conservar los 45 archivos y 168 tests existentes, y no declarar verificado ningún escenario que no se haya ejecutado.

## Migration Plan

No hay migración de datos ni de despliegue. El cambio solo agrega la pantalla y el selector, y retira el marcador de `/alumnos`. Revertir el código devuelve el marcador y no altera datos ya gestionados; el backend y sus permisos no se modifican. El archivado de OpenSpec queda fuera de este cambio hasta que el usuario lo autorice.
