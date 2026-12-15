# Design: toggle-mis-alumnos-observaciones

## Context

`AlumnoRows` renderiza las cards del listado «Mis alumnos» y hoy delega las observaciones en `AlumnoObservaciones` con `variant="inline"` y recorte de dos líneas. Ese componente mide el desborde con `ResizeObserver` y solo muestra «Ver más» cuando el texto supera la vista previa. La nómina de Administrador (`AlumnosTable`) ya usa `variant="dialog"`: un botón «Ver más» abre el componente compartido `Dialog` (elemento nativo `<dialog>` modal) con el título `Observaciones de <alumno>` y el texto completo con scroll. El contrato `AlumnoAsignado` ya expone `observaciones: string | null` desde `GET /api/alumnos/asignados`.

## Goals / Non-Goals

**Goals:**

- Mostrar un botón sutil «Ver observación» en las cards de «Mis alumnos» siempre que haya observaciones no vacías.
- Reutilizar el diálogo modal de observaciones que usa la nómina al pulsar ese botón, sin mostrar texto de observación en la card.
- Mantener la altura de la card y el foco accesible al cerrar.

**Non-Goals:**

- Cambiar la API, los hooks de datos o el modelo de `AlumnoAsignado`.
- Editar observaciones desde el listado.
- Modificar la ficha del alumno ni la nómina de Administrador.

## Decisions

- **Decisión:** agregar a `AlumnoObservaciones` una variante `button-dialog` que renderiza solo un botón compacto con ícono de nota y etiqueta «Ver observación» cuando el texto no está vacío; al pulsarlo abre el mismo `Dialog` compartido que usa `variant="dialog"`, con el título `Observaciones de <alumno>`. Alternativas descartadas: (a) reutilizar `variant="dialog"` directamente en `AlumnoRows`, porque muestra la vista previa recortada en el flujo de la card y solo ofrece botón si desborda; (b) el popover flotante con `<dialog open>` anterior, descartado por el usuario en favor del diálogo modal de la nómina; (c) expandir en línea la card, porque cambia la altura.
- **Decisión:** extraer el contenido del diálogo a un componente interno usado por ambas variantes (`dialog` y `button-dialog`) para garantizar que el diálogo de «Mis alumnos» sea idéntico al de la nómina (título, botón «Cerrar», `max-h-[60vh]`, scroll y estilos).
- **Decisión:** el botón usa `aria-haspopup="dialog"` y `aria-label` con el nombre del alumno para distinguirlo entre cards; el `Dialog` existente maneja `showModal`, `Escape`, cierre y devolución del foco al disparador.
- **Decisión:** el disparador se ubica junto al nombre y el badge de estado de `AlumnoRows`; `AlumnoFicha` y `AlumnosTable` mantienen sus variantes `inline` y `dialog` sin cambios.

## Archivos afectados

- `src/features/alumnos/components/AlumnoObservaciones.tsx`
- `src/features/alumnos/components/AlumnoObservaciones.test.tsx`
- `src/features/alumnos/components/AlumnoRows.tsx`
- `src/features/alumnos/pages/MisAlumnosPage.test.tsx`

Los hooks de datos (`useAlumnosAsignados`) y el contrato (`AlumnoAsignado`) no cambian.

## Riesgos / Trade-offs

- **Doble implementación del diálogo:** si la nómina y las cards no comparten el mismo contenido, podrían divergir. Mitigación: extraer un componente interno común para el contenido del diálogo y cubrir ambas variantes en pruebas.
- **Observaciones muy extensas:** el diálogo modal puede exceder la ventana. Mitigación: conservar `max-h-[60vh]` con `overflow-y-auto` del diálogo existente.
- **Pruebas existentes de `MisAlumnosPage`:** la prueba actual espera ver el texto de la observación al renderizar; pasará a esperar el botón y el texto solo dentro del diálogo abierto.

## Estrategia de pruebas

- `AlumnoObservaciones.test.tsx`: variante `button-dialog` muestra el botón solo con texto no vacío, abre el diálogo con título y texto completo al pulsarlo, cierra con «Cerrar», y expone `aria-haspopup="dialog"`; `inline` y `dialog` conservan sus pruebas.
- `MisAlumnosPage.test.tsx`: card con observación muestra «Ver observación» sin el texto en el flujo; al pulsar se abre el diálogo con la observación; card sin observación no muestra el botón.
- Verificación final: `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test`, `yarn build`.
