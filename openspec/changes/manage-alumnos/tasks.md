# Tasks

> Aplicar un bloque por vez y detenerse al terminar cada etapa; no iniciar el bloque siguiente sin indicación. La evidencia de comportamiento es Sistema (manual) según el diseño; no se agregan pruebas automatizadas nuevas.

## 1. Nómina de Alumnos (HU 25)

- [ ] 1.1 Agregar tipos y contrato de la nómina (`AlumnoNomina`, `AlumnosNominaPage`, `ListAlumnosNominaParams`) y `getAlumnosNomina` en `api/alumnos.service.ts`; exponer `useAlumnosNomina` con clave `['alumnos','nomina',…]`, filtros opcionales y `keepPreviousData`; montar `AlumnosPage` en `/alumnos` con carga, error, reintento y vacío. Verificar con `yarn typecheck` y, en el ambiente de prueba, acceso por rol, carga, error recuperable y ausencia de resultados (HU 25; RN-34).
- [ ] 1.2 Agregar búsqueda por nombre y filtros de estado y presencia de Profesor, con paginación de diez por defecto y tamaños configurables; volver a la primera página al cambiar un filtro o el tamaño. Verificar manualmente filtros combinados, cambio de tamaño, navegación y una página sin coincidencias (HU 25).
- [ ] 1.3 Agregar `AlumnosTable` con nombre, DNI, teléfono, nacimiento, fecha de ingreso, email, observaciones —o «Sin observaciones» cuando sean `null`—, Profesor asignado o ausencia y estado; conservar la tabla accesible con desplazamiento horizontal en móvil. Verificar manualmente filas activas, de baja, con y sin Profesor, con y sin observaciones, textos largos y la presentación en 390 px y 1440 px (HU 25).

## 2. Selector compartido de Profesores (HU 16 y HU 23)

- [ ] 2.1 Implementar `ProfesorSelector` en `features/profesores` con búsqueda por nombre, solo Profesores activos, diez resultados por página, estados de carga/error/vacío, selección accesible y callback; publicarlo desde `features/profesores/index.ts` sin exponer internals. Verificar con `yarn typecheck`, revisión de imports y teclado/foco; los escenarios de búsqueda y paginación se ejecutan al integrarlo en el alta (3.3) y en la asignación (4.1) (HU 16, HU 23; RN-26).

## 3. Alta y modificación de Alumno (HU 16 y HU 18)

- [x] 3.1 Crear `alumno-form.schema.ts` con las mismas reglas del contrato para nombre, DNI, teléfono, nacimiento, email, fecha de ingreso y observaciones, y la extensión de alta con `profesorId`; agregar `alumno-errors.ts` para mapear `400`, duplicados y errores de Profesor. Verificar con `yarn typecheck`; los rechazos se recorren en 3.3 y 3.4 (HU 16, HU 18; RN-25, RN-32).
- [ ] 3.2 Agregar `createAlumno`/`updateAlumno`, `useCreateAlumno`/`useUpdateAlumno` con `retry: false`, invalidación de `['alumnos']` y de `['profesores']` cuando cambia la cantidad de alumnos asignados. Verificar con `yarn typecheck` y, en 3.3/3.4, que la nómina se actualiza tras el éxito y no se cierra el diálogo ante un error (HU 16, HU 18).
- [ ] 3.3 Implementar `AlumnoForm` en modo alta con datos personales, observaciones opcionales, fecha de ingreso opcional y `ProfesorSelector` obligatorio; conectar «Nuevo alumno» en la nómina. Verificar manualmente alta válida, búsqueda y selección de Profesor activo, observaciones vacías, fecha omitida, envío duplicado bloqueado, `400` por campo y `409` de documento o email (HU 16; RN-25, RN-26, RN-32, RN-33).
- [ ] 3.4 Completar el modo edición con datos precargados desde la nómina, Profesor y estado no editables, fecha de ingreso convertida a `datetime-local`, fecha vacía que conserva la registrada y observaciones vacías que se eliminan; conectar «Modificar» en filas activas y dadas de baja. Verificar manualmente edición de ambos estados, conservación de la fecha, borrado de observaciones, conflicto de documento o email y actualización de la nómina (HU 18; RN-25).

## 4. Asignación y reasignación de Profesor (HU 23)

- [ ] 4.1 Agregar `assignProfesor` y `useAssignProfesor` con `retry: false`, invalidación de `['alumnos']` y `['profesores']`, e implementar `AssignProfesorDialog` con el Profesor actual, el selector, la confirmación deshabilitada sin un Profesor distinto y los errores dentro del diálogo; conectar la acción de fila para Alumnos activos. Verificar manualmente asignación sin Profesor, reasignación con actual y nuevo visibles, cancelación, `409` por Alumno o Profesor inactivo, conflicto concurrente y refresco de la nómina (HU 23; RN-26, RN-27, RN-35).

## 5. Baja y reactivación de Alumno (HU 20 y HU 24)

- [ ] 5.1 Agregar `deactivateAlumno` y `useDeactivateAlumno` con `retry: false` e invalidación de `['alumnos']` y `['profesores']`; implementar la acción de baja con confirmación que informe la conservación del historial y el cierre de acceso, y conectar la fila de Alumnos activos. Verificar manualmente cancelación, confirmación, `204` con mensaje fijo, `409` de baja ya realizada y actualización de la fila (HU 20; RN-29, RN-34, RN-35).
- [ ] 5.2 Agregar `reactivateAlumno` y `useReactivateAlumno` con `retry: false` e invalidación de `['alumnos']` y `['profesores']`; implementar la acción de reactivación con confirmación que explique la conservación condicional del Profesor y conectar la fila de Alumnos dados de baja. Verificar manualmente confirmación, `409` de Alumno ya activo, resultado con Profesor conservado o sin Profesor y actualización de la fila (HU 24; RN-29, RN-30, RN-31, RN-34).

## 6. Integración, regresión y cierre

- [ ] 6.1 Invalidar `['alumnos']` desde `useDeactivateProfesor` y `useUpdateProfesor` para reflejar la desasignación y el nombre actualizado del Profesor en la nómina. Verificar manualmente que dar de baja un Profesor deja a sus Alumnos sin Profesor y que modificar su nombre actualiza la nómina de Alumnos (HU 23, HU 25; RN-27).
- [ ] 6.2 Ejecutar la regresión manual: Mis Alumnos del Profesor, planes y entrenamientos conservados tras asignar, dar de baja y reactivar, acceso por rol, errores `401`/`403` y presentación en móvil y escritorio. Registrar escenarios ejecutados y pendientes (HU 16, HU 18, HU 20, HU 23, HU 24, HU 25; RN-29, RN-35).
- [ ] 6.3 Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `yarn build`; revisar que no aparezcan warnings nuevos y reportar cada resultado real. La línea base observada es typecheck en verde, 168 tests en verde y lint con cuatro warnings previos en `planes`; al tocar `src/App.tsx` su formato quedó corregido y `format:check` pasa (HU 16, HU 18, HU 20, HU 23, HU 24, HU 25).
- [ ] 6.4 Preparar el resumen de PR con alcance, trazabilidad (`HU:` y `Reglas:`), validación y escenarios manuales, sin commit, push ni apertura de PR hasta recibir autorización explícita.

## Workflow follow-up

- Confirmar la excepción de pruebas Sistema (manual) al aprobar la planificación.
- Conceder `alumno:eliminar` al Administrador en el ambiente de prueba antes de verificar la HU 20.
- Archivar el cambio solo con todas las tareas completas, `openspec validate manage-alumnos --strict` en verde y autorización del usuario.

## Evidencia

- Tareas 1.1 a 1.3 implementadas: tipos y contrato de la nómina, `getAlumnosNomina`, `useAlumnosNomina`, `AlumnosPage`, `AlumnosTable`, ruta `/alumnos` y export público de la página. La tabla muestra fecha de ingreso y observaciones, con «Sin observaciones» cuando el valor es `null`. No se agregaron acciones ni mutaciones de etapas posteriores.
- Tarea 2.1 implementada: `ProfesorSelector` con búsqueda remota por nombre, `estado=activo`, diez resultados por página, reinicio de página al buscar, selección y limpieza controladas por el padre, panel de seleccionado independiente de la página, estados de carga/error/reintento/vacío y bloqueo por `disabled`. Se publica solo el componente y `ProfesorSeleccionado` desde `features/profesores/index.ts`; no depende de `alumnos` ni ejecuta mutaciones. Verificación estática con `yarn typecheck`, `yarn lint` y revisión de imports; la prueba interactiva queda pendiente hasta montarlo en el alta (3.3) y en la asignación (4.1), porque aún no tiene consumidor.
- Tareas 3.1 a 3.4 implementadas en código: esquema compartido de alta/edición y mapeo de errores, `createAlumno`/`updateAlumno`, hooks con `retry: false` e invalidación de nómina, asignados, perfil y profesores según corresponda, `AlumnoForm` con selector público en alta y Profesor de solo lectura en edición, fecha de ingreso comparada para no truncar el instante registrado, observaciones vacías enviadas como `null`, y acción «Modificar» más «Nuevo alumno» en la nómina. La verificación tipo/lint pasó; la verificación funcional autenticada como Administrador queda pendiente por falta de credenciales.
- Tarea 4.1 implementada en código: `assignProfesor`/`useAssignProfesor` con `retry: false` e invalidación de nómina, asignados, perfil y profesores; `AssignProfesorDialog` con alumno, Profesor actual y nuevo, selector público, confirmación deshabilitada sin selección distinta, bloqueo de doble envío y mensajes por `ALUMNO_NO_ENCONTRADO`, `PROFESOR_NO_ENCONTRADO`, `ALUMNO_INACTIVO`, `PROFESOR_INACTIVO` y `CONFLICTO`; acción visible solo en filas activas y sin desasignación manual. La verificación funcional de asignación y reasignación queda pendiente por falta de credenciales de Administrador.
- `yarn typecheck` en verde; `yarn lint` en verde con los cuatro warnings previos de `planes`; `yarn test` con 45 archivos y 168 tests en verde; `yarn format:check` y `yarn build` en verde con el aviso previo de chunk mayor a 500 kB.
- Sistema manual con sesión de Profesor: `/alumnos` redirige a Inicio sin consultar `/alumnos/nomina`; `/mis-alumnos` sigue listando sus alumnos. Con sesión de Alumno: Mi plan, Historial y `/alumnos/me` siguen funcionando. `GET /api/alumnos/nomina` con sesión de Profesor responde `403 SIN_PERMISO`.
- Pendiente: verificación autenticada como Administrador del listado, datos y formatos, Profesor nulo, ambos estados, filtros combinados, tamaños de página, carga, error, reintento, vacío y presentación móvil/escritorio. No se usaron credenciales de `.env` por la regla de seguridad; las tareas 1.1 a 1.3 no se marcan hasta ejecutar esos escenarios.
