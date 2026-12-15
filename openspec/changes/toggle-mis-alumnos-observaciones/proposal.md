# Proposal: toggle-mis-alumnos-observaciones

## Why

En «Mis alumnos» las cards muestran siempre el texto de las observaciones recortado a dos líneas y solo ofrecen «Ver más» cuando el navegador detecta desborde; al expandir, la card cambia de altura y desalinea la grilla. El profesor necesita consultar la observación completa sin alterar el layout de las cards ni salir de la pantalla, reutilizando el diálogo de observaciones que ya existe en la nómina de alumnos.

## What Changes

- En cada card de «Mis alumnos», si el alumno tiene observaciones no vacías, mostrar un botón sutil con ícono de nota y la etiqueta «Ver observación» junto al nombre y el badge de estado; si no tiene observaciones, no mostrar ningún control ni texto de observaciones.
- Al activar «Ver observación», abrir el diálogo modal de observaciones ya implementado para la nómina de alumnos, con el texto completo y el título «Observaciones de <alumno>».
- Cerrar el diálogo con su botón «Cerrar» o con `Escape`, devolviendo el foco al botón que lo abrió.
- Mantener el acceso a la ficha del alumno y el resto de la card sin cambios; la card no cambia de altura.

### Supuestos

- El pedido aplica a las cards del listado «Mis alumnos» (profesor); la ficha del alumno y la nómina de Administrador conservan su comportamiento actual.
- El disparador visible dice «Ver observación» y abre el mismo diálogo modal de la nómina (`Dialog`), no un popover flotante.
- El diálogo muestra el texto completo con scroll interno si excede la altura disponible, sin recortar ni truncar el contenido.

### Fuera de alcance

- Cambios en el endpoint `GET /api/alumnos/asignados` ni en el contrato `AlumnoAsignado`; el campo `observaciones` ya se consume.
- Edición de observaciones desde «Mis alumnos».
- Cambios en la tabla de nómina de Administrador, en la ficha del alumno o en el formulario de alta/modificación.
- Cambios en búsqueda, paginación, filtro de inactivos o permisos.

## Capabilities

### New Capabilities

- `mis-alumnos-observaciones`: visualización bajo demanda de las observaciones del alumno desde las cards del listado «Mis alumnos» mediante el diálogo de observaciones.

### Modified Capabilities

Ninguna.

## Impact

- **Código:** `src/features/alumnos/components/AlumnoRows.tsx` y el componente compartido de observaciones `src/features/alumnos/components/AlumnoObservaciones.tsx`.
- **Pruebas:** `src/features/alumnos/pages/MisAlumnosPage.test.tsx` y `src/features/alumnos/components/AlumnoObservaciones.test.tsx`.
- **Contratos y API:** sin cambios; se reutiliza `AlumnoAsignado.observaciones` del endpoint existente `GET /api/alumnos/asignados`.
- **Dependencias:** ninguna nueva; se reutiliza el componente `Dialog` existente.
