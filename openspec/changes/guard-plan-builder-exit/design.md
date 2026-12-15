# Design: Aviso de salida del constructor de planes

## Technical Approach

`PlanBuilderForm` calcula si hay cambios sin guardar comparando los valores actuales del formulario contra una línea base inicial (no usa `formState.isDirty` porque la precarga por copia hace `form.reset`, que no marca el formulario como sucio). Informa ese estado a `AlumnoFicha` con `onUnsavedChange` y protege sus propias salidas («Cancelar» y la flecha de volver). `AlumnoFicha` protege el botón «Volver a mis alumnos», el cambio de pestaña y la navegación del enrutador con `useBlocker`, mostrando el mismo diálogo de confirmación. El enrutador ya es un data router (`createBrowserRouter`), por lo que el bloqueo funciona con el atrás del navegador.

## Architecture Decisions

| # | Decisión | Alternativas | Elección y razón |
|---|----------|--------------|------------------|
| 1 | Detectar cambios comparando `useWatch` contra una línea base en estado | (a) `formState.isDirty`; (b) escuchar `form.watch` | Comparar contra la línea base detecta también la precarga por copia (`form.reset`) y vuelve a limpio al actualizar la línea base tras un guardado exitoso o «Empezar desde cero». `isDirty` de react-hook-form no marca la copia porque `reset` redefine los valores por defecto. |
| 2 | Aviso presentacional reutilizable (`AvisoSalidaPlan`) y `useBlocker` en `AlumnoFicha` | (a) `useBlocker` dentro de `PlanBuilderForm`; (b) duplicar diálogos | `PlanBuilderForm` se renderiza en pruebas con `MemoryRouter` (no data router) y `useBlocker` exige data router. Además, las salidas por pestaña y «Volver a mis alumnos» viven en `AlumnoFicha`. Un solo componente de diálogo y un bloqueo a nivel ficha cubren todo. |
| 3 | Prop `onUnsavedChange` en `PlanBuilderForm` | (a) estado global; (b) contexto | El contenedor necesita conocer el estado sucio para interceptar sus controles. Un callback explícito mantiene el flujo `Page → Hook → Service` y no agrega estado global. |
| 4 | Línea base se actualiza al recibir `registrado` | (a) resetear el formulario tras guardar; (b) desmontar al guardar | Actualizar la línea base conserva los valores visibles y el mensaje de éxito del alta, pero desactiva el aviso de salida hasta que el Profesor vuelva a editar. |
| 5 | Mismo patrón que `AvisoSalidaEntrenamiento` | (a) `window.confirm`; (b) `ConfirmationDialog` | `AlertDialog` es el patrón del proyecto para descartar borradores locales. Se mantienen los textos «Seguir editando» y «Salir y descartar» y se excluye `/login` del bloqueo para permitir la redirección por sesión vencida. |

## Data Flow

```
PlanBuilderForm
  ├─ useWatch(values) + líneaBase ──▶ hayCambios
  ├─ onUnsavedChange(hayCambios) ──▶ AlumnoFicha.hayCambiosPlan
  ├─ intentarSalir(onCancel) ──▶ AvisoSalidaPlan (Cancelar / flecha)
  └─ registrado ──▶ setLíneaBase(valores actuales) ──▶ hayCambios = false

AlumnoFicha (useBlocker con hayCambiosPlan)
  ├─ Volver a mis alumnos / cambio de pestaña ──▶ AvisoSalidaPlan
  ├─ navegación del enrutador y atrás ──▶ blocker.proceed() / blocker.reset()
  └─ builder unmount ──▶ onUnsavedChange(false)
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `src/features/planes/components/AvisoSalidaPlan.tsx` | Create | Diálogo de confirmación con «Seguir editando» y «Salir y descartar». |
| `src/features/planes/components/PlanBuilderForm.tsx` | Modify | Cálculo de cambios sin guardar, línea base tras guardar, `onUnsavedChange`, confirmación de `onCancel`. |
| `src/features/planes/components/PlanBuilderHeader.tsx` | Modify | Sin cambios de contrato; recibe el `onCancel` protegido del formulario. |
| `src/features/alumnos/components/AlumnoFicha.tsx` | Modify | Estado `hayCambiosPlan`, confirmación de «Volver a mis alumnos» y pestañas, `useBlocker` para navegación y atrás. |
| `src/features/planes/index.ts` | Modify | Exportar `AvisoSalidaPlan` si lo consume `AlumnoFicha` desde el barrel. |
| `src/features/planes/components/PlanBuilderForm.test.tsx` | Modify | Pruebas de salida con y sin cambios, confirmación y salida posterior a guardar. |
| `src/features/planes/components/PlanBuilderForm.copia.test.tsx` | Modify | Prueba de salida tras precargar copia y tras «Empezar desde cero». |
| `src/features/alumnos/components/AlumnoFicha.test.tsx` | Create | Pruebas de salida por botón, pestaña y atrás del navegador. |

## Testing Strategy

- RED/GREEN con Vitest + Testing Library por comportamiento observable (`getByRole('alertdialog')`, botones y valores del formulario).
- `AlumnoFicha` se prueba con `createMemoryRouter` para habilitar `useBlocker`.
- Al cierre: `openspec validate guard-plan-builder-exit --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`.

## Risks

| Riesgo | Mitigación |
|--------|------------|
| Falsa alarma de cambios por serialización inestable | La comparación usa el mismo objeto de valores iniciales y la copia proviene de una función con la misma forma; se cubre con pruebas de copia y de «Empezar desde cero». |
| Bloqueo durante el guardado | Los controles ya están deshabilitados con `isPending`; el aviso no se abre mientras guarda. |
| Navegación tras sesión vencida | El bloqueo excluye `/login`, igual que el aviso de entrenamientos. |
| Estado sucio residual al desmontar el constructor | El efecto de `onUnsavedChange` limpia a `false` al desmontar. |

## Accessibility

El aviso usa `AlertDialog` de Radix con título y descripción asociados; el foco entra al diálogo, «Seguir editando» cancela y Escape también cancela, y al cerrar se devuelve el foco al control de origen.
