# Proposal

## Why

El Administrador ya consulta y gestiona la nómina de Profesores, pero la ruta `/alumnos` todavía muestra una sección pendiente: las HU 16, 18, 20, 23, 24 y 25 no tienen interfaz administrativa. Los seis comandos de Alumno ya están integrados en `Proyecto3_Back` (`develop`, `da765fc`), incluida la nómina con los campos necesarios para la edición, así que la pantalla puede construirse sobre el contrato vigente sin ampliarlo.

## What Changes

- Habilitar `/alumnos` como nómina administrativa de Alumnos con datos personales, Profesor asignado, estado y acciones por fila (HU 25).
- Permitir buscar por nombre y filtrar por estado y por presencia de Profesor, con paginación de diez filas por defecto y tamaño configurable (HU 25).
- Dar de alta un Alumno con sus datos personales, observaciones opcionales y un Profesor activo elegido mediante búsqueda paginada; la fecha de ingreso y la cuenta quedan a cargo del servidor (HU 16).
- Modificar los datos de un Alumno activo o dado de baja, incluida la fecha de ingreso y las observaciones, sin cambiar su Profesor ni su estado (HU 18).
- Asignar o reasignar un Profesor activo a un Alumno activo mostrando el Profesor actual y el nuevo antes de confirmar (HU 23).
- Dar de baja a un Alumno activo con confirmación explícita (HU 20).
- Reactivar a un Alumno dado de baja con confirmación explícita (HU 24).
- Exponer un selector de Profesores activos reutilizable desde la feature `profesores`, sin trasladar sus detalles internos a `alumnos`.

## Capabilities

### New Capabilities

- `gestion-alumnos`: consulta y gestión administrativa del ciclo de vida del Alumno desde una única pantalla: nómina, alta, modificación, asignación o reasignación de Profesor, baja y reactivación.

### Modified Capabilities

Ninguna. El selector de Profesores es una pieza de interfaz reutilizable y la invalidación de caché no cambia el comportamiento especificado de `gestion-profesores`.

## Impact

- **Rutas:** `/alumnos` deja de ser una sección pendiente y monta la nueva pantalla bajo el grupo de Administrador. No se agregan rutas ni se alteran los guards por rol.
- **Feature `alumnos`:** tipos y contrato de la nómina, service HTTP, hooks de consulta y mutación, esquemas de formulario, componentes y página.
- **Feature `profesores`:** se publica el selector de Profesores activos y se amplía la invalidación de las operaciones que cambian la asignación o el nombre visible en la nómina de Alumnos.
- **Endpoints consumidos** (relativos a la base que ya incluye `/api`):

  | HU | Método y ruta | Uso |
  |---|---|---|
  | 25 | `GET /alumnos/nomina` | Nómina filtrada y paginada |
  | 16 | `POST /alumnos` | Alta del Alumno y su cuenta |
  | 18 | `PUT /alumnos/:id` | Modificación de datos |
  | 23 | `PUT /alumnos/:id/profesor` | Asignación o reasignación |
  | 20 | `DELETE /alumnos/:id` | Baja |
  | 24 | `POST /alumnos/:id/reactivar` | Reactivación |
  | 16, 23 | `GET /profesores?estado=activo` | Selección de Profesor por nombre |

  Todos existen en el contrato vigente; ninguna parte de la pantalla depende de endpoints ausentes.
- **Dependencias y backend:** no se agregan dependencias ni se modifica el backend, sus permisos o su esquema.
- **Trazabilidad:** HU 16, HU 18, HU 20, HU 23, HU 24 y HU 25; RN-25, RN-26, RN-27, RN-29, RN-30, RN-31, RN-32, RN-33, RN-34 y RN-35.

## Fuera de alcance

- Backend, contrato HTTP, permisos, autenticación y autorización real; la interfaz solo refleja el rol y los errores del servidor.
- CRUD de Profesores, salvo el selector público y la invalidación mínima de caché que la nómina de Alumnos necesita.
- Planes, entrenamientos, historial y seguimiento, que solo se verifican como regresión.
- Modificación de datos de cuenta, contraseña, rol o estado desde el formulario de edición.
- Nuevos endpoints, dependencias, stores, capas genéricas o refactorizaciones ajenas al alcance.
- Pruebas automatizadas nuevas: el criterio acordado para estas HU es Sistema (manual), documentado en el diseño. Las suites existentes se conservan y se ejecutan.
