# Tasks

## 1. Contrato y capa de datos

- [x] 1.1 En `src/features/planes/types.ts` declarar `SeguimientoEstado` (`'sin_plan' | 'por_terminar'`), `SeguimientoAlumno` (`alumno: { id: number; nombre: string }`, `estado`, `fechaFin: string | null`) y `SeguimientoResponse` (`items: SeguimientoAlumno[]`), con los campos verbatim del contrato. Verificar con `yarn typecheck`. Requisito «Consultar los alumnos sin plan o por vencer (HU 5 y RN-40)».
- [x] 1.2 En `src/features/planes/api/planes.service.ts` agregar `getSeguimiento(dias: number, signal?: AbortSignal): Promise<SeguimientoResponse>` que llame `api.get('/planes/seguimiento', { params: { dias }, signal })` y devuelva el sobre `{ items }` sin transformarlo. Verificar con `yarn typecheck` y contra el backend que la respuesta trae `items`. Requisito «Consultar los alumnos sin plan o por vencer (HU 5 y RN-40)».
- [x] 1.3 Crear `src/features/planes/hooks/useAlumnosSeguimiento.ts` con `useQuery`, clave `['planes', 'seguimiento', { dias }]` y `queryFn: ({ signal }) => planesService.getSeguimiento(dias, signal)`, sin `staleTime`, `retry` ni `enabled` propios. Verificar con `yarn typecheck` que cambiar `dias` recompone la clave y dispara el refetch. Requisito «Seleccionar el horizonte de días (HU 5)».
- [x] 1.4 Exportar `useAlumnosSeguimiento` desde `src/features/planes/index.ts` para que la página lo importe por el barrel y no por import profundo. Verificar con `yarn typecheck` y `yarn lint` sin warnings nuevos. Requisito «Consultar los alumnos sin plan o por vencer (HU 5 y RN-40)».

## 2. Pantalla de seguimiento

- [x] 2.1 Crear `src/features/alumnos/pages/AlumnosSeguimientoPage.tsx` con el selector de horizonte: `useState<number>(7)` e `Input type="number" min={1} step={1}` con etiqueta asociada, que solo acepta enteros `>= 1` y conserva el valor anterior ante cualquier otro input. Verificar a mano que al abrir muestra 7, consulta con `dias=7` y que al escribir 30 recarga con `dias=30`. Requisito «Seleccionar el horizonte de días (HU 5)».
- [x] 2.2 En la misma página montar la tabla (encabezados Alumno/Estado/Fecha de fin, `id: alumno.id`): nombre, `Badge variant="destructive"` «Sin plan» para `sin_plan`, `Badge variant="secondary"` «Por terminar» para `por_terminar` y `fechaFin` en `dd/MM/yyyy` por split de string (`null` → «—»), sin `new Date`. Sin acciones de editar ni eliminar. Verificar con `yarn typecheck` y fila por fila. Requisitos «Consultar los alumnos sin plan o por vencer (HU 5 y RN-40)» y «No ofrecer acciones de edición ni eliminación (HU 5)».
- [x] 2.3 En la misma página atender los estados: `<output>Cargando alumnos…</output>` durante la consulta; `Alert variant="destructive"` con mensaje y botón «Reintentar» (`refetch`) al fallar, distinguiendo 401/403 (acceso o sesión) de 500 o fallo de red (mensaje genérico) y sin mostrar la lista como vacía; `EmptyState title="Sin alumnos en seguimiento"` con `items` vacío. Verificar los tres estados contra el backend. Requisitos «Mostrar carga y error con reintento (HU 5)» y «Mostrar el estado vacío (HU 5)».
- [x] 2.4 En la misma página cerrar el acceso con `useCan('plan:consultar')`: sin permiso o mientras la sesión no está confirmada, mostrar aviso de acceso denegado y no renderizar tabla ni estados de datos. Verificar con una sesión sin el permiso. Requisito «Respetar la visibilidad por permiso (HU 5)».

## 3. Ruta, navegación y suite existente

- [x] 3.1 En `src/app/routes/navigation.ts` agregar a `Destination` un `permission?: Permission` opcional, marcar el destino `/alumnos-sin-plan-o-por-vencer` con `plan:consultar` y filtrar en `getVisibleDestinations` los destinos cuyo permiso falte en la sesión. Verificar en Inicio y en la barra de navegación. Requisito «Respetar la visibilidad por permiso (HU 5)».
- [x] 3.2 En `src/App.tsx` mapear `/alumnos-sin-plan-o-por-vencer` a `AlumnosSeguimientoPage` en lugar de `PlaceholderPage`. Verificar que la ruta deja de mostrar «Esta sección estará disponible próximamente.». Requisito «Consultar los alumnos sin plan o por vencer (HU 5 y RN-40)».
- [x] 3.3 Ajustar `src/App.test.tsx` sin crear archivos de prueba nuevos: la sesión Profesor del caso «does not grant Profesor access to the Catálogo route» usa `permisos: []`, así que el filtro de 3.1 oculta el enlace y el caso falla. Darle `plan:consultar` a esa sesión (afirmar que el enlace no aparece sin el permiso también sirve) y verificar con `yarn test` que la suite existente queda en verde. Requisito «Respetar la visibilidad por permiso (HU 5)».

## 4. Verificación

- [x] 4.1 Checklist manual con `yarn dev` y el backend real en `http://localhost:3000`, como Profesor con `plan:consultar`: (a) la ruta muestra la tabla con una fila por alumno; (b) el selector muestra 7 y la consulta sale con `dias=7`; (c) cambiar a otro entero `>= 1` recarga con el nuevo `dias` y con 0 o decimal conserva el valor anterior; (d) cada fila muestra nombre, el Badge «Sin plan» o «Por terminar» y la fecha de fin solo en `por_terminar` (en «Sin plan», «—»); (e) no hay acciones de editar ni eliminar; (f) durante la carga se ve «Cargando alumnos…»; (g) con `items` vacío se ve «Sin alumnos en seguimiento»; (h) con 401/403 se ve el mensaje de acceso o sesión y con 500 o sin red el genérico, siempre con «Reintentar» y sin lista vacía engañosa; (i) sin `plan:consultar` el enlace no aparece en Inicio ni en la navegación, y entrar por URL directa no muestra datos; (j) la tabla se lee en móvil y escritorio. Requisito «Verificar de forma manual sin tests unitarios (HU 5)».
- [x] 4.2 Ejecutar `yarn typecheck && yarn lint && yarn build` (sin errores ni warnings nuevos), `yarn test` (suite existente en verde), `yarn format:check` y `openspec validate consult-alumnos-seguimiento --strict`. Requisito «Verificar de forma manual sin tests unitarios (HU 5)».

## Referencias (solo lectura)

- `src/features/auth/hooks/useCan.ts` — helper `useCan(permission)` ya existente, devuelve `false` mientras carga la sesión.
- `src/lib/apiError.ts` — `ApiError.status` para distinguir 401/403 del fallo genérico.
- `src/components/ui/Table.tsx`, `src/components/ui/Badge.tsx`, `src/components/ui/EmptyState.tsx`, `src/components/ui/Alert.tsx`, `src/components/ui/Input.tsx`, `src/components/ui/forms/Field.tsx` — componentes compartidos a reutilizar tal cual (`QueryFailure` no sirve: usa la variante por defecto del `Alert` y el spec exige la destructiva).

## Review Workload Forecast

Estimated changed lines: 190
400-line budget risk: Low
Chained PRs recommended: No
Chain strategy: pending
Decision needed before apply: No

El cambio es un único PR cohesivo de frontend que toca siete archivos de producción (tipos, service, hook, barrel, página, navegación y ruta) más un ajuste puntual en la suite existente, y ninguna tarea agrega archivos de prueba: el grueso del volumen son las ~130 líneas de la página nueva y las ~16 de tipos y service, con el resto en cambios de pocas líneas. Queda muy por debajo del presupuesto de 400 líneas, así que no hace falta encadenar PRs ni pedir una excepción de tamaño: conviene un solo PR revisable de una vez, del tipo `feat(planes): add alumnos seguimiento screen` con el footer `Refs: openspec/changes/consult-alumnos-seguimiento`. Como no se recibió una estrategia de entrega explícita y el riesgo de presupuesto es bajo, se asume `single-pr` sin decisión previa y con verificación manual más `yarn typecheck && yarn lint && yarn build` antes de abrir el PR; el único punto que exige atención es que el filtro por `plan:consultar` rompe un caso existente de `src/App.test.tsx` y hay que corregirlo en el mismo PR.
