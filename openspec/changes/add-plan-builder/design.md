# Design

## Context

Ver `proposal.md`. El backend implementa y prueba `POST /api/planes` y las lecturas de apoyo; este cambio consume esos contratos sin modificarlos. El frontend tiene sesión, guards por rol, TanStack Query, React Hook Form + Zod, controles compartidos y paginación, pero `App.tsx` todavía monta marcadores para las rutas de profesor.

Contratos confirmados en el backend:

- `GET /api/alumnos/asignados?nombre&page&limit` → `{ items: [{ id, nombre }], page, limit, totalPages }`.
- `GET /api/objetivos-plan?page&limit` → `{ items: [{ id, nombre, descripcion }], page, limit, totalPages }`.
- `GET /api/ejercicios?nombre&categoriaId&page&limit` → `{ items: [{ id, nombre, categoria, material, unidad, descripcion, foto }], page, limit, totalPages }`.
- `POST /api/planes` → `201` con el plan registrado (`id`, `numeroPlan`, fechas, bloques, días, prescripciones y profesor).
- Errores: `400` con `errores: [{ campo, mensaje }]`, `403` por permiso/perfil/pertenencia, `409` por solape o alumno dado de baja, `401` por sesión.

## Goals / Non-Goals

**Objetivo:** entregar la HU 1 en una pantalla de escritorio prioritaria y utilizable en móvil, con estados de carga, vacío, error y éxito.

**Fuera de alcance:** HU 3 a HU 6, copia en el servidor, entrenamientos, CRUD de catálogos y cambios de backend, de sesión o de permisos.

## Decisions

### D1. Una sola feature para el flujo

Todo el flujo vive en `src/features/planes/`:

```text
features/planes/
├── api/planes.service.ts
├── types.ts
├── schemas/plan.schema.ts
├── hooks/useAlumnosAsignados.ts
├── hooks/useObjetivosPlan.ts
├── hooks/useEjercicios.ts
├── hooks/useCreatePlan.ts
├── components/AlumnoList.tsx
├── components/ObjetivoSelect.tsx
├── components/EjercicioPicker.tsx
├── components/BloqueEjercicios.tsx
├── components/DiasFuerzaEditor.tsx
├── components/PrescripcionesEditor.tsx
├── components/PlanBuilderForm.tsx
├── pages/MisAlumnosPage.tsx
└── pages/PlanBuilderPage.tsx
```

`planes.service.ts` expone `getAlumnosAsignados`, `getObjetivosPlan`, `getEjercicios` y `createPlan`; los tres primeros son lecturas de apoyo del alta, no una feature de alumnos o catálogo independiente. Alternativa descartada: crear `features/alumnos` y `features/catalogo` ahora. No tienen otro consumidor todavía y obligarían a imports entre features o APIs públicas prematuras (YAGNI). Se extraerán cuando otra pantalla las necesite.

### D2. Rutas y visibilidad

- `/mis-alumnos` deja de usar el marcador generado en `App.tsx` y monta `MisAlumnosPage`.
- `/planes/nuevo/:alumnoId` monta `PlanBuilderPage`.
- Ambas cuelgan de `RequireAuth` + `RequireRole role="Profesor"`. Se agrega `app/guards/RequirePermission.tsx`, que usa `useCan` y redirige o muestra acceso denegado cuando falta el permiso. La ruta del constructor exige `plan:crear`; el listado exige `alumno:consultar`.
- La acción «Crear plan» se oculta hasta que la sesión y `plan:crear` estén disponibles. `RequireRole` sigue siendo comodidad de UI: el backend autoriza cada operación.
- `navigation.ts` conserva `/mis-alumnos`; no se inventan destinos nuevos. El constructor se abre desde el listado y no se agrega al menú.

Alternativa descartada: un modal dentro de `/mis-alumnos`. Un formulario largo con bloques dinámicos necesita URL propia para recargar, volver y probar.

### D3. Resolución del alumno destinatario

El listado navega al constructor con `state: { alumno: { id, nombre } }`. En un acceso directo sin estado, la página consulta `getAlumnosAsignados({ page: 1, limit: 100 })` y busca el `alumnoId`; si no aparece, muestra «El alumno no está disponible» y un enlace a `/mis-alumnos`, sin formulario. El backend sigue validando la pertenencia al registrar. Limitación conocida: un profesor con más de 100 alumnos no puede resolver por nombre un acceso directo; se documenta como deuda y el camino normal es el listado.

### D4. Estado del servidor con TanStack Query

- Claves: `['planes', 'alumnos-asignados', { nombre, page, limit }]`, `['planes', 'objetivos-plan', { page, limit }]`, `['planes', 'ejercicios', { nombre, page, limit }]`.
- `useCreatePlan` usa `useMutation`; en `onSuccess` invalida `['planes']` para que las lecturas del flujo se refresquen. No se copian respuestas a `useState`.
- La búsqueda de ejercicios se dispara con el texto del campo y se pagina con el componente existente; no se consulta por cada tecla sin control, se aplica un debounce local antes de actualizar la clave.
- El estado de formulario (bloques, días, prescripciones, selección) vive en React Hook Form; no se duplica en la caché.

### D5. Formulario y contrato

`plan.schema.ts` define `planFormSchema` con Zod y `zodResolver`. Refleja el contrato de transporte sin traducir sus nombres: `fechaDesde`, `cantidadSemanas`, `alumnoId`, `objetivoId`, `comentario`, `movilidad`, `core`, `dias[].fuerza` y `prescripcionesSemanales[].{ series, cantidadObjetivo, rir, segundosDeDescanso }`.

Reglas de interfaz: fecha `YYYY-MM-DD`, semanas 4 a 12, movilidad y core con al menos un ejercicio, 1 a 5 días con fuerza no vacía, comentario hasta 1000 caracteres, prescripciones completas con series y cantidad objetivo mayores que cero, y `rir`/descanso no negativos. No se envía `numeroPlan`; el formulario no lo declara. El backend conserva la última palabra sobre RN-01 a RN-07, RN-09, RN-10, RN-11 y RN-13.

Alternativa descartada: reutilizar directamente los DTO del backend como tipos. No existen en este repositorio; `types.ts` refleja el JSON confirmado y el service adapta solo la forma.

### D6. Bloques dinámicos y prescripciones

`useFieldArray` administra movilidad, core, días y prescripciones. Al cambiar `cantidadSemanas`, un efecto ajusta el arreglo de prescripciones conservando las filas existentes y agregando o quitando las necesarias, sin reordenar las que quedan. Los días se limitan a 5 y los bloques de fuerza a un mínimo de un ejercicio.

La interfaz impide repetir un ejercicio en el mismo día (movilidad + core + fuerza) y avisa si ya está incluido; permite el mismo ejercicio en días distintos. Es una anticipación de RN-05, no una autorización: un estado inconsistente que llegue al backend se muestra como error de validación.

### D7. Errores y permisos

`ApiError.details` se mapea con `setError` al campo correspondiente cuando el backend devuelve `errores`. Los códigos `PLAN_SOLAPADO`, `ALUMNO_NO_ASIGNADO`, `ALUMNO_NO_ACTIVO` y `PROFESOR_NO_ACTIVO` producen mensajes generales distintos de un error de formato. `401` lo resuelve el interceptor de sesión existente; la página no maneja tokens.

`permissions/permissions.ts` pasa de un arreglo vacío a los nombres aprobados que usa este cambio: `plan:crear`, `alumno:consultar`, `ejercicio:consultar` y `objetivo-plan:consultar`. `useCan` y `hasPermission` no cambian. No se asumen roles distintos de los que devuelve la sesión.

### D8. Accesibilidad y responsive

Todos los campos llevan `label` asociado y los errores `aria-describedby` + `aria-invalid`. Los bloques dinámicos usan `button` nativos, foco visible y mensajes anunciados. El listado y el constructor se prueban en móvil y escritorio; el profesor prioriza escritorio, sin perder usabilidad móvil. Se reutilizan `Input`, `Button`, `Card`, `Alert`, `EmptyState` y `Pagination`.

### D10. Alumno seleccionable en el constructor

El constructor recibe el alumno inicial de la ruta o del listado y la lista de alumnos asignados. El campo «Alumno» es un `Select` habilitado sobre el `alumnoId` del formulario; el valor inicial es el alumno de la ruta y las opciones son los asignados. Al cambiarlo, el alta usa el nuevo `alumnoId`, el nombre del mensaje de éxito se resuelve contra la opción elegida y la estructura ya cargada se conserva. El alumno inicial se agrega a las opciones si no está en la página de asignados.

Alternativa descartada: navegar a otra URL con el nuevo `alumnoId`. Recargaría el constructor y perdería los datos cargados.

### D11. Reordenar y quitar ejercicios

Cada fila de un bloque es arrastrable con HTML5 drag and drop; el grip es el indicador visual y la fila completa es la zona de arrastre. En movilidad y core se usa `useFieldArray.move`; en la fuerza del día se reordena el arreglo con `setValue`. El `orden` que se envía es la posición del arreglo, no un campo editable.

El único control de la fila es un botón de papelera rojo con nombre accesible que quita el ejercicio. No hay menú de acciones: el reordenamiento es por arrastre y la eliminación por el botón.

### D9. Alineación con los wireframes

La pantalla del constructor sigue el wireframe P-05: encabezado con volver, «Nuevo plan», «Guardar» y «Cancelar»; tarjeta de configuración con alumno, objetivo, fecha desde, duración, días y «Copiar de»; columna central con pestañas de día, movilidad y core compartidos y la fuerza del día activo; y tarjeta de prescripción semanal en tabla.

Decisiones de contrato frente al dibujo:

- La columna «CANT.» del wireframe muestra rangos («8-10»); el backend define `cantidadObjetivo` como entero. La interfaz usa un entero para no inventar un contrato de rango.
- El wireframe no muestra descanso; el backend exige `segundosDeDescanso`. La interfaz lo mantiene con el valor por defecto de la prescripción y lo envía siempre.
- «Copiar de» se muestra deshabilitado con «— desde cero —». La copia es un flujo posterior sobre la lectura de HU 3 y queda fuera de este cambio.

El wireframe P-04 («Planes de entrenamiento») lista planes, pero el backend aprobado solo expone el alta y el plan vigente por alumno. No existe un endpoint de listado de planes, así que esa pantalla no se implementa en este cambio sin inventar el contrato. Queda registrada como dependencia para un cambio posterior.

## Risks / Trade-offs

- **Constructor extenso:** se parte en componentes por bloque para no superar el objetivo de ~150 líneas y mantener las pruebas por archivo.
- **Contrato sin endpoint de alumno por id:** el acceso directo se resuelve con la primera página de asignados (D3). Es una limitación explícita, no un supuesto de negocio.
- **Autorización de UI:** ocultar acciones no protege el recurso; el backend valida permiso, perfil y pertenencia.
- **Duplicados de ejercicios:** la comprobación local puede no cubrir todo estado posible; el backend rechaza RN-05 y la interfaz muestra el `400`.
- **Fotos:** la URL firmada puede expirar; se usa la que entrega cada respuesta y no se persiste.
- **Permisos del catálogo:** si la sesión no trae los permisos de lectura, la pantalla muestra el error del `403`; no se inventan permisos alternativos.

## Migration Plan

Sin migración ni cambios de backend. El cambio se implementa en una rama `feature/add-plan-builder` y se verifica con `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate add-plan-builder --strict`.

## Open Questions

Ninguna que cambie el alcance. La resolución de un acceso directo con más de 100 alumnos queda como deuda técnica documentada; si el equipo necesita deep links completos, se propone un endpoint de lectura por identificador en el backend.
