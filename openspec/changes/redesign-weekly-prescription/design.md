# Design: redesign-weekly-prescription

## Contexto

El constructor de plan distribuía configuración y prescripción semanal en columnas laterales y usaba tarjetas por semana para la prescripción. En 1920x1080 la prescripción no siempre entraba en la vista y las acciones de copia y comentario ocupaban espacio dentro de la configuración.

## Decisión

1. **Cabecera con diálogos:** `PlanBuilderHeader` conserva el volver y el título a la izquierda. A la derecha agrupa `Copiar de`, `Comentario`, `Cancelar` y `Guardar`. `Copiar de` y `Comentario` abren el `Dialog` nativo compartido con `CopiaOrigenField` y `ComentarioField`, reutilizando el `useFormContext` del formulario. El header observa el valor de `comentario` con `useWatch` y recibe `copiaPlanId` para mostrar un punto lima cuando hay contenido. El `SelectContent` de copia recibe como contenedor del portal el elemento `<dialog>` montado (`onDialogElement`), para que la lista quede dentro del top layer nativo y sea seleccionable por encima del modal.
2. **Configuración en barra:** `PlanBaseFields` quitó `Comentario` y `Copiar de`; queda un `Card` compacto (`px-4 py-3`) con un `h2` accesible solo para lectores y una grilla `grid-cols-2 lg:grid-cols-5 gap-3`. Los SelectTrigger e Input usan altura `h-9` y las etiquetas quedan a `gap-1.5` para que la barra mida menos de 95 px.
3. **Dos columnas:** `PlanBuilderForm` usa `xl:grid-cols-[minmax(0,1fr)_420px] items-start gap-4`. La columna izquierda apila `BloquesCompartidos` (con `md:grid-cols-2 gap-3` para Movilidad y Core) y `DiasFuerzaEditor`. La derecha contiene `PrescripcionesEditor` con `xl:sticky xl:top-4`.
4. **Tabla de prescripción:** `PrescripcionesEditor` reemplaza las tarjetas por una tabla semántica `table-fixed` de cinco columnas (`Sem`, `Series`, `Cantidad`, `RIR`, `Desc. (s)`), filas `S1`..`S12`, inputs `h-8` con `aria-label` por semana y errores bajo la celda. El contenedor tiene `max-h-[calc(100vh-260px)] overflow-auto` y `thead` con `sticky top-0 bg-surface` para mantener la cabecera visible.
5. **Compactación de bloques:** `BloqueEjercicios` reduce paddings (`p-3`), altura de filas, foto (`size-7`) y botón de quitar (`size-8`), preservando drag and drop, botones y nombres accesibles.

## Alternativas descartadas

- **Mantener popovers propios:** el repo ya tiene un `Dialog` accesible con manejo de foco; se reutiliza en lugar de introducir un componente nuevo.
- **Mantener la tabla con tarjetas por semana:** consume más altura y no entra cómodamente junto al resto en 1080p.
- **Fijar la tabla con `overflow-y` en la página completa:** la columna derecha sticky y el scroll interno acotado mantienen el resto del formulario visible.

## Archivos afectados

- `src/features/planes/components/PlanBuilderHeader.tsx`
- `src/features/planes/components/PlanBaseFields.tsx`
- `src/features/planes/components/PlanBuilderForm.tsx`
- `src/features/planes/components/BloquesCompartidos.tsx`
- `src/features/planes/components/BloqueEjercicios.tsx`
- `src/features/planes/components/PrescripcionesEditor.tsx`
- pruebas del constructor en `PlanBuilderForm.test.tsx` y `PlanBuilderForm.copia.test.tsx`

## Riesgos

- **Campos ocultos en diálogos y pruebas existentes:** las pruebas se actualizaron para abrir `Copiar de` y `Comentario`; el estado sigue en react-hook-form y persiste al cerrar.
- **Estabilidad de la tabla en columnas angostas:** `table-fixed` con `colgroup` evita que los inputs ensanchen la tabla y generen scroll horizontal en escritorio.
- **Cabecera en modo edición:** `Copiar de` solo se ofrece en alta, igual que antes.

## Estrategia de pruebas

Se actualizan las pruebas de constructor para el nuevo recorrido de cabecera, la apertura de los diálogos y los rótulos `S1`/`S6`. Se ejecutan `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test` y `yarn build`.
