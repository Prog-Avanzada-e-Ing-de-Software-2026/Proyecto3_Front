# Design

## Context

La ruta ya está declarada en la navegación de Administrador. La API usa la cookie de sesión. El frontend permite editar profesores activos y dados de baja con el mismo PUT. La navegación y el acceso directo siguen la convención de rutas exclusivas por rol. La API autoriza cada operación y la pantalla comunica los rechazos. La nómina no incluye fecha de ingreso.

## Goals / Non-Goals

Gestionar profesores en una única pantalla. Las cuentas, la unicidad y la desasignación siguen siendo responsabilidad del backend.

## Decisions

- Reutilizar el layout, la tabla, los diálogos, los campos y la paginación compartida. La tabla conserva todas las columnas con desplazamiento horizontal en móvil y controles con foco visible.
- La feature `profesores` usa `ProfesoresPage`, `ProfesorForm` y los controles de la nómina. Los hooks consultan e invalidan por familia de claves y delegan HTTP a `profesores.service.ts` y al cliente compartido. Se descarta mantener una copia local de la nómina.
- La edición usa los cinco datos disponibles. La fecha de ingreso parte vacía, se explica según el modo y, si se ingresa, se envía como ISO 8601 desde la hora local. Se descarta pedir un detalle que la API no ofrece.
- `cantidadAlumnos` representa los alumnos activos asignados. La tabla y el aviso de baja muestran ese valor con su alcance explícito. La edición de profesores dados de baja requiere una versión de la API que acepte el PUT para ese estado.

## Risks / Trade-offs

El total representa la nómina consultada y puede variar por cambios concurrentes. La API aplica el estado real al confirmar. Las pruebas cubren acceso por rol, errores de autorización de la API, payloads, estados de la lista, validaciones y modales. La corrida de suites está excluida por pedido del usuario.
