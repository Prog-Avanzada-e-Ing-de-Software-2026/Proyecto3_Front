# Design: standardize-ui-iconography

## Context

See `proposal.md` — Why. El relevamiento de la rama actual confirma:

- `lucide-react` ya está instalado y en uso en navegación, formularios, tablas de planes y el flujo de entrenamiento.
- `Button` ya expone `variant="ghost"`, `size="icon"` (44 × 44 px) y aplica `size-4` a los SVG internos. También admite `asChild` mediante Radix Slot.
- Las acciones de las nóminas de alumnos y profesores son botones de texto; los diálogos de confirmación reciben el trigger como `ReactElement`.
- `EmptyState`, `Alert`, `QueryFailure` y `LoadingCard` ya existen; no hay un componente de tooltip accesible.
- La paleta de `src/index.css` ya incluye `canvas`, `surface`, `line`, `cream`, `muted` y `lime-accent`, y el proyecto usa rojo semántico de Tailwind para acciones destructivas.
- La navegación ya usa iconos Lucide con texto y conserva rutas, orden y visibilidad por rol.

## Goals / Non-Goals

**Goals:**

- Centralizar la representación de acciones iconográficas en una única extensión de `Button`, sin duplicar variantes ni estilos.
- Aplicar la convención primero en nóminas y listados, y luego en navegación, formularios y feedback.
- Conservar los nombres accesibles existentes y el texto visible donde corresponde.
- Mantener el comportamiento: mismo callback, mismas condiciones, mismos diálogos y mismas mutaciones.

**Non-Goals:**

- Crear un registro global de iconos, un contexto de iconografía o un sistema de tooltips con dependencias nuevas.
- Reemplazar los iconos de navegación o de formularios que ya cumplen la convención.
- Cambiar la jerarquía de variantes de `Button`, la paleta o la tipografía.
- Agregar pruebas unitarias nuevas ni modificar la estrategia de pruebas de Sistema.

## Decisions

### 1. `IconButton` como extensión mínima de `Button`

Se crea `src/components/ui/IconButton.tsx` que recibe un icono Lucide tipado, `label` obligatorio y `title` opcional, y renderiza `Button` con `variant="ghost"` y `size="icon"` por defecto, aplicando `aria-label` y `aria-hidden="true"` al icono.

- **Por qué:** evita repetir `aria-label`, `aria-hidden`, tamaño y variante en cada fila, y mantiene una sola fuente de estilos.
- **Alternativas descartadas:** un componente de botón paralelo con su propio CVA (duplica estilos y diverge); un mapa global de acciones (abstracción innecesaria y acopla la UI a una tabla de configuración).
- **Compatibilidad:** reenvía `ref`, `disabled`, `onClick`, `className` y atributos restantes al `Button`; no crea botones anidados. Los triggers de Radix siguen siendo el `Button` renderizado, por lo que `ConfirmationDialog` no cambia.
- **Excepción:** cuando la acción icónica es un enlace de navegación, se conserva `Button asChild` con `Link` y el icono, en lugar de usar `IconButton` con navegación imperativa.

### 2. Ayuda contextual con `title` y `aria-label`

Los botones exclusivamente icónicos usan `title` como ayuda de escritorio y `aria-label` como nombre accesible, sin incorporar una librería de tooltips.

- **Por qué:** el alcance prohíbe dependencias injustificadas y no existe un tooltip accesible compartido; `title` no altera el layout ni agrega paradas de tabulación.
- **Alternativas descartadas:** Radix Tooltip o un tooltip propio (nueva dependencia o complejidad de teclado y posicionamiento); reemplazar el texto por un tooltip (rompe accesibilidad táctil).

### 3. Agrupación de acciones sin tocar `Table`

Las celdas de acciones siguen siendo un contenedor flex horizontal con `flex-wrap` y separación uniforme. No se modifica `Table` ni su scroll.

- **Por qué:** la tabla ya resuelve el desbordamiento horizontal; el cambio debe ser local a la celda de acciones.
- **Orden:** consulta, modificación, acciones específicas y baja/eliminación. No se altera el orden cuando tiene significado funcional (por ejemplo, la secuencia de confirmación).

### 4. Iconos junto a texto en acciones principales

Las acciones principales conservan su texto y agregan un icono decorativo (`aria-hidden`), reutilizando `Button`.

- **Por qué:** el texto sigue siendo el nombre accesible y la iconografía refuerza la identificación sin reemplazar el lenguaje ubicuo.
- **Alcance:** nuevo alumno/profesor, registrar plan, guardar, volver, buscar, ver ficha/plan/detalle, iniciar y finalizar entrenamiento, agregar/quitar series y ejercicios. No se agregan iconos a todos los campos ni se altera su disposición.

### 5. Feedback con iconos contextuales

`EmptyState` incorpora un prop opcional `icon` (nodo o icono Lucide) que se renderiza decorativo, y los avisos de éxito/error agregan el icono correspondiente cuando el contexto lo justifica.

- **Por qué:** reutiliza los componentes existentes y evita duplicar markup o mensajes.
- **Alternativas descartadas:** un `EmptyState` por pantalla (duplica estructura); íconos forzados en todos los vacíos (ruido visual).
- **Restricción:** el icono no reemplaza título, descripción, acción ni `role`; no se agregan animaciones decorativas ni indicadores de carga nuevos.

### 6. Navegación existente

Se conservan los iconos y textos actuales de `src/app/routes/navigation.ts`. Solo se alinea `ClockAlert` a `CalendarClock` para la semántica de «Alumnos sin plan o por vencer». El destino Catálogo se retiró en el cambio `remove-catalogo-navigation`, por lo que no requiere icono de navegación.

- **Por qué:** los destinos ya cumplen tamaño, texto y accesibilidad; cambiarlos en masa agrega riesgo sin beneficio.
- **Excepción documentada:** ninguna en navegación; los iconos de conceptos de catálogo se mantienen para los flujos que los usan (por ejemplo, `Dumbbell` para ejercicios).

## Rutas, componentes y hooks afectados

- **Compartidos:** `src/components/ui/Button.tsx` (sin cambios de API), `src/components/ui/IconButton.tsx` (nuevo), `src/components/ui/EmptyState.tsx`, `src/components/feedback/QueryFailure.tsx`, `src/components/feedback/LoadingCard.tsx` (sin cambios).
- **Alumnos:** `AlumnosTable.tsx`, `AlumnoEstadoAction.tsx`, `AlumnoRows.tsx`, `AlumnoFicha.tsx`, `AlumnosPage.tsx`, `MisAlumnosPage.tsx`, `AssignProfesorDialog.tsx` (solo trigger), `AlumnosFilters.tsx` (si corresponde).
- **Profesores:** `ProfesoresTable.tsx`, `ProfesorEstadoAction.tsx`, `ProfesoresPage.tsx`.
- **Planes:** `PlanHistorialSection.tsx`, `PlanHistorialCard.tsx`, `PlanDetalleSection.tsx`, `PlanBuilderHeader.tsx`, `PlanBuilderMessages.tsx`, `BloqueEjercicios.tsx`, `DiasFuerzaEditor.tsx`, `MiPlanPage.tsx`, `PlanVigenteSection.tsx` y `PlanDetalleSection` como consumidores de feedback.
- **Ejercicios y entrenamientos:** `EjercicioSelector.tsx`, `EjercicioResultRow.tsx`, `GuiaEntrenamiento.tsx`, `EjercicioEntrenamientoCard.tsx`, `SeriesEntrenamientoFields.tsx`, `RegistroEntrenamientoForm.tsx`, `HistorialEntrenamientosTable.tsx`, `UltimaCargaSection.tsx`.
- **Seguimiento:** `SeguimientoAlumno.tsx`, `RecordSection.tsx`, `EvolucionSection.tsx`, `AsistenciasSection.tsx`, `SeguimientoError.tsx` y los estados vacíos.
- **Navegación:** `src/app/routes/navigation.ts`, `src/app/layouts/Navbar.tsx`, `src/app/layouts/AppLayout.tsx`.
- **Autenticación e inicio:** acciones principales y enlaces de `LoginPage`, `RequestRestauracionPage`, `ConfirmRestauracionPage` y `HomePage`.
- **Hooks, services y contratos:** sin cambios. No se tocan `useQuery`, `useMutation`, claves de caché, invalidaciones ni `src/lib/api.ts`.

## Riesgos / Trade-offs

- **[Botón icónico sin texto en móvil]** → Se conserva `aria-label` y `title`, y se mantiene texto visible en acciones principales, ambiguas o críticas. Las acciones de estado siguen confirmándose en un diálogo con texto.
- **[Trigger de Radix envuelto]** → `IconButton` renderiza un único `Button` y reenvía props/ref; se prueba manualmente abrir baja/reactivación y eliminación con teclado y puntero.
- **[Regresión de selectores en pruebas existentes]** → Se conservan nombres accesibles y textos visibles; si un test depende del texto reemplazado, se ajusta solo el selector a un nombre accesible equivalente sin cambiar aserciones.
- **[Desbordamiento de la columna de acciones]** → La celda usa `flex-wrap`; la tabla mantiene su scroll horizontal. Se verifica a 390 px y 1440 px.
- **[Icono incorrecto para baja de personas]** → La baja usa `UserMinus`/`UserCheck`, nunca `Trash2`; la eliminación de catálogo o plan usa `Trash2`.
- **[Ayuda contextual no accesible en táctil]** → `title` es una mejora de escritorio; el nombre accesible y la confirmación textual cubren el caso táctil. No se depende del hover.

## Estrategia de pruebas

- **Regresión automatizada:** `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn build` y `yarn test`. Se adaptan solo selectores que dependan del texto visible reemplazado.
- **Sistema manual:** checklist de `proposal`/`spec`: nóminas (modificar, asignar/reasignar, baja/reactivación), catálogos/planes (consultar, modificar, copiar, eliminar), mis alumnos, historial, navegación por rol, formularios, entrenamiento, estados vacíos/error, escritorio y móvil, y teclado.
- **Accesibilidad manual:** foco visible, activación por teclado, apertura/cierre de diálogos, ausencia de controles sin nombre y ausencia de botones anidados.

## Open Questions

Ninguna que afecte el alcance: no se agregan operaciones ni se modifican contratos.
