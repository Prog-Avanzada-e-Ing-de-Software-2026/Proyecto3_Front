# Tasks

## 1. Componentes compartidos y convención

- [x] 1.1 Crear `src/components/ui/IconButton.tsx` como extensión de `Button` con icono Lucide tipado, `label` obligatorio, `title` opcional, `aria-hidden` en el SVG y reenvío de props/ref; verificar con `yarn typecheck` y uso manual en una fila.
- [x] 1.2 Extender `EmptyState` con un prop opcional de icono decorativo sin alterar título, descripción ni acción; verificar que los vacíos existentes renderizan igual sin icono.
- [x] 1.3 Incorporar iconos de advertencia y éxito en `QueryFailure` y en los avisos de éxito/error reutilizando `Alert`; verificar que el mensaje y el reintento siguen presentes.
- [x] 1.4 Actualizar `docs/agreements/buenas_practicas.md` con biblioteca, semántica, tamaños, colores, accesibilidad y reglas para conservar texto; verificar que `yarn format:check` pasa.

## 2. Nóminas de alumnos y profesores

- [x] 2.1 Reemplazar las acciones de texto de `AlumnosTable` por `Pencil` y `UserRoundCog` con nombres accesibles dinámicos y condiciones actuales; verificar que asignar/reasignar y modificar siguen invocando los mismos callbacks.
- [x] 2.2 Aplicar `UserMinus`/`UserCheck` al trigger de `AlumnoEstadoAction` conservando label, confirmación, estados pendientes y errores; verificar baja y reactivación con un alumno activo e inactivo.
- [x] 2.3 Reemplazar la acción de modificar de `ProfesoresTable` por `Pencil` con nombre accesible; verificar que abre el mismo formulario.
- [x] 2.4 Aplicar `UserMinus`/`UserCheck` al trigger de `ProfesorEstadoAction` conservando confirmación y mensajes; verificar baja y reactivación.
- [x] 2.5 Incorporar `Eye` a la acción «Ver ficha» de `AlumnoRows` conservando su prominencia y texto; verificar que abre la ficha del alumno correcto.
- [x] 2.6 Agregar `Plus` a «Nuevo alumno» y «Nuevo profesor» y a las acciones de limpiar filtros/búsqueda cuando corresponda; verificar que los formularios y filtros mantienen su comportamiento.
- [x] 2.7 Ajustar solo los selectores de pruebas existentes que dependan del texto reemplazado, conservando aserciones; verificar que las suites de alumnos y profesores pasan.

## 3. Planes y listados

- [x] 3.1 Incorporar `Eye` a «Ver plan» en `PlanHistorialCard` y `Plus` a «Registrar plan» en `PlanHistorialSection`, conservando texto y callbacks; verificar la apertura del detalle y el alta.
- [x] 3.2 Agregar `Pencil`, `Trash2` y `ArrowLeft` a las acciones de `PlanDetalleSection` conservando visibilidad por situación y permiso; verificar que modificar, eliminar y volver mantienen sus flujos.
- [x] 3.3 Agregar `Save` a «Guardar» y conservar `ArrowLeft` en `PlanBuilderHeader`; verificar creación y edición con el mismo submit y estados pendientes.
- [x] 3.4 Agregar `Plus` a «+ Ejercicio» y «+ Día» en `BloqueEjercicios` y `DiasFuerzaEditor` y conservar `Trash2` para quitar; verificar que agregar, quitar y reordenar no cambian.
- [x] 3.5 Ajustar los selectores de pruebas de plan si el texto visible cambió; verificar `yarn test` de las suites de planes.

## 4. Ejercicios, entrenamiento y seguimiento

- [x] 4.1 Agregar `Plus` a «Seleccionar»/«Agregar» en `EjercicioResultRow` y `GuiaEntrenamiento` y `Search` a «Buscar» en `EjercicioSelector`; verificar búsqueda y selección sin duplicados.
- [x] 4.2 Agregar `Trash2` a quitar ejercicio/serie y `Plus` a «Agregar serie» en `EjercicioEntrenamientoCard` y `SeriesEntrenamientoFields`; verificar que las series se agregan y eliminan igual y que el foco se conserva.
- [x] 4.3 Agregar `Eye` a «Ver detalle» en `HistorialEntrenamientosTable`; verificar la apertura del diálogo con el entrenamiento correcto.
- [x] 4.4 Agregar `Check` a «Finalizar entrenamiento» y `Play`/`Dumbbell` a la acción de inicio cuando exista, conservando confirmación y envío; verificar el flujo completo de registro.
- [x] 4.5 Incorporar `Trophy`, `ChartNoAxesCombined`, `CalendarDays` y `Dumbbell` en las secciones de seguimiento y en sus estados vacíos; verificar asistencias, récord y evolución sin cambios de cálculo.
- [x] 4.6 Ajustar los selectores de pruebas de entrenamiento y seguimiento si el texto visible cambió; verificar que sus suites pasan.

## 5. Navegación y autenticación

- [x] 5.1 Alinear `CalendarClock` en `navigation.ts` para «Alumnos sin plan o por vencer» y conservar `LibraryBig` en Catálogo como excepción documentada; verificar rutas, orden y visibilidad por rol con `yarn test`.
- [ ] 5.2 Verificar que `Navbar` y `AppLayout` mantienen icono más texto, tamaño 20 px, estado activo y cierre de sesión; comprobar navegación móvil y escritorio.
- [x] 5.3 Agregar iconos de acción a los botones principales de autenticación e inicio sin cambiar validaciones ni enlaces; verificar inicio de sesión, restauración y navegación de inicio.

## 6. Verificación de integración

- [x] 6.1 Ejecutar `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn build` y `yarn test`; registrar cada resultado real sin deshabilitar reglas ni tests.
- [ ] 6.2 Ejecutar la checklist de pruebas de Sistema manual de nóminas, catálogos/planes, mis alumnos, historial, navegación por rol, formularios, entrenamiento, estados y teclado; registrar qué se ejecutó y qué quedó pendiente.
- [x] 6.3 Validar el cambio con `openspec validate standardize-ui-iconography --strict` en verde y revisar el diff completo antes de cerrar.

## Workflow follow-up

- Commit sugerido: `style(ui): standardize iconography across the application` con `Refs: openspec/changes/standardize-ui-iconography`.
- No hacer push, abrir PR ni archivar sin autorización explícita del usuario.
- Archivar solo con tareas completas, validación en verde y revisión del usuario.
