# Tasks

## 1. Permisos y base de la feature

- [x] 1.1 Agregar a `permissions/permissions.ts` los nombres `plan:crear`, `alumno:consultar`, `ejercicio:consultar` y `objetivo-plan:consultar`, y crear `app/guards/RequirePermission.tsx` con `useCan`; probar `RequirePermission` y `hasPermission` con permiso presente, ausente y sesión en carga. Trazabilidad: requisito «Respetar rol y permisos en la interfaz».
- [x] 1.2 Crear `features/planes/types.ts` con los tipos del contrato (`AlumnoAsignado`, `ObjetivoPlan`, `Ejercicio`, `PrescripcionesSemanales`, `CrearPlanRequest`, `PlanRegistrado`) copiando verbatim los campos del backend; verificar con typecheck y una prueba de tipos cuando aporte.
- [x] 1.3 Implementar `features/planes/api/planes.service.ts` con `getAlumnosAsignados`, `getObjetivosPlan`, `getEjercicios` y `createPlan` sobre `src/lib/api.ts`; probar en `planes.service.test.ts` las rutas, los query params, el cuerpo enviado y la propagación de errores con `api` mockeado. Trazabilidad: requisitos de listado, estructura y envío.

## 2. Estado del servidor y validación

- [x] 2.1 Implementar `useAlumnosAsignados`, `useObjetivosPlan` y `useEjercicios` con claves estables de TanStack Query y paginación; probar estados de carga, éxito, error y cambio de filtros con un `QueryClientProvider` de test. Trazabilidad: requisitos de listado, catálogo y estados.
- [x] 2.2 Implementar `useCreatePlan` con `useMutation` e invalidación de `['planes']` en `onSuccess`; probar que no duplica el envío, invalida la clave y propaga `ApiError`. Trazabilidad: requisito de envío.
- [x] 2.3 Definir `schemas/plan.schema.ts` con Zod para fecha `YYYY-MM-DD`, semanas 4 a 12, bloques no vacíos, 1 a 5 días con fuerza, comentario hasta 1000 y prescripciones completas; probar casos válidos e inválidos en `plan.schema.test.ts`. Trazabilidad: requisito de estructura.

## 3. Listado de alumnos

- [x] 3.1 Implementar `MisAlumnosPage` con búsqueda por nombre, paginación, estados de carga, vacío y error, y una acción «Crear plan» por alumno; probar la interacción con Testing Library (roles, etiquetas y navegación). Trazabilidad: requisito «Elegir un alumno asignado».
- [x] 3.2 Montar `/mis-alumnos` en las rutas con `RequireAuth`, `RequireRole` y `RequirePermission` (`alumno:consultar`), retirando el marcador generado para ese destino; probar el acceso permitido y denegado. Trazabilidad: requisitos de listado y permisos.

## 4. Constructor de plan

- [x] 4.1 Crear `PlanBuilderPage` y la ruta `/planes/nuevo/:alumnoId` con `plan:crear`; resolver el alumno desde `location.state` o, en acceso directo, desde la primera página de asignados, y mostrar el estado «alumno no disponible» sin formulario cuando no corresponda; probar ambos caminos. Trazabilidad: requisito «Abrir el constructor para un alumno asignado».
- [x] 4.2 Implementar la tarjeta de configuración del wireframe P-05 (alumno, objetivo, fecha desde, duración, días y «Copiar de» deshabilitado) con etiquetas y errores asociados; probar validación, selección de objetivo y estados de carga/error del catálogo. Trazabilidad: requisito de estructura.
- [x] 4.3 Implementar `EjercicioPicker` y `BloqueEjercicios` con «+ Ejercicio», búsqueda, lista numerada y menú de acciones; probar búsqueda, selección y conservación del orden. Trazabilidad: requisito «Seleccionar ejercicios por bloque».
- [x] 4.4 Implementar `DiasFuerzaEditor` con pestañas de día, selector de cantidad (1 a 5) y bloque de fuerza del día activo; probar los límites y que un día no quede vacío. Trazabilidad: requisito de estructura.
- [x] 4.5 Incorporar la prevención de ejercicios repetidos en el mismo día (movilidad + core + fuerza) con aviso, permitiendo el mismo ejercicio en días distintos; probar ambos casos. Trazabilidad: requisito «Seleccionar ejercicios por bloque» y RN-05.
- [x] 4.6 Implementar `PrescripcionesEditor` como tabla Sem/Series/Cant./RIR, con una fila por semana que se ajusta al cambiar la duración y conserva las filas existentes; el descanso se envía con el valor por defecto. Probar el ajuste y la validación. Trazabilidad: requisito de estructura y RN-07.
- [x] 4.7 Integrar el envío con «Guardar»/«Cancelar» del encabezado, estado pendiente sin doble envío, confirmación con número de plan, mapeo de `errores` por campo y mensajes distintos para `403`, `409` y fallo de conexión; probar cada respuesta. Trazabilidad: requisito «Enviar el plan y comunicar el resultado».
- [x] 4.8 Permitir cambiar el alumno en el constructor entre los asignados, con el de la ruta preseleccionado; usar el `alumnoId` del formulario en el alta y el nombre elegido en la confirmación; probar el cambio sin perder la estructura. Trazabilidad: requisito «Cambiar el alumno destinatario» y RN-10.
- [x] 4.9 Permitir reordenar los ejercicios de un bloque arrastrando la fila y quitar cada uno con un botón de papelera rojo, para movilidad, core y la fuerza del día; probar el orden enviado y la eliminación. Trazabilidad: requisitos «Reordenar los ejercicios de un bloque» y «Quitar un ejercicio de un bloque», y RN-02.

## 5. Accesibilidad, responsive y cierre

- [x] 5.1 Revisar y ajustar etiquetas, `aria-describedby`, `aria-invalid`, foco visible y navegación por teclado en listado y constructor; probar con `userEvent.tab` y consultas por rol/etiqueta. Trazabilidad: requisito de accesibilidad.
- [ ] 5.2 Revisar el listado y el constructor en móvil y escritorio, corrigiendo superposiciones y controles inaccesibles; documentar las vistas comprobadas. Trazabilidad: requisito de accesibilidad y responsive.
- [x] 5.3 Ejecutar `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`; corregir lo que falle y registrar la salida observada.
- [x] 5.4 Ejecutar `openspec validate add-plan-builder --strict` y confirmar que cada requisito tiene su prueba y que todos los escenarios están cubiertos.

## Evidencia

- 1.1-1.3: `RequirePermission.test.tsx`, `planes.service.test.ts`, `RequirePermission`.
- 2.1-2.2: `useAlumnosAsignados.test.tsx`, `useCreatePlan.test.tsx`, `PlanBuilderForm.test.tsx`.
- 2.3: `plan.schema.test.ts` (6 casos).
- 3.1-3.2: `MisAlumnosPage.test.tsx` (6 casos) y rutas en `App.tsx`.
- 4.1: `PlanBuilderPage.test.tsx` (5 casos).
- 4.2-4.7: `PlanBuilderForm.test.tsx` (6 casos) y `EjercicioPicker.test.tsx` (4 casos).
- 5.1: prueba de foco por teclado en el encabezado del constructor y etiquetas/errores asociados.
- 5.3: `yarn typecheck`, `yarn lint`, `yarn test` (17 archivos, 59 tests), `yarn format:check` y `yarn build` en verde.
- 5.2: revisión estructural de clases responsive y estados; la verificación visual en navegador queda pendiente de revisión humana.

- P-05: encabezado, tarjeta de configuración, pestañas de día, bloques con «+ Ejercicio» y tabla de prescripción implementados según el wireframe.
- P-04: no implementado; el backend no expone un listado de planes, solo el alta y el plan vigente por alumno. Requiere un cambio de backend o una composición explícita en un cambio posterior.

- 4.8: `PlanBuilderForm.test.tsx` cambia el alumno y el alta usa el nuevo `alumnoId`; `PlanBaseFields` muestra los asignados y el inicial.

- 4.9: `BloqueEjercicios.test.tsx` cubre el botón de papelera y el arrastre de filas; `PlanBuilderForm.copia.test.tsx` verifica que el alta envía el orden reordenado del día.
