# Proposal: consult-alumnos-seguimiento

## Objetivo y contexto

El profesor necesita identificar rápidamente qué alumnos requieren atención: aquellos sin plan vigente o cuyo plan está por vencer. Actualmente no existe una vista consolidada que muestre este estado de seguimiento, obligando al profesor a revisar alumno por alumno.

Este cambio implementa la pantalla HU 5 que consume el endpoint `GET /api/planes/seguimiento?dias=N` (ya disponible en backend, PR #28) y la monta en la ruta `/alumnos-sin-plan-o-por-vencer` existente en la navegación del rol Profesor.

## Alcance

### In Scope

- Pantalla de seguimiento que lista alumnos con estado `sin_plan` o `por_terminar`
- Consumo del endpoint `GET /api/planes/seguimiento?dias=N` con el contrato actual
- Visualización de nombre del alumno, estado (con Badge) y fecha de fin cuando aplica
- Estados de carga, vacío y error siguiendo patrones existentes (Alert, EmptyState)
- Integración en la ruta `/alumnos-sin-plan-o-por-vencer` del Profesor
- Visibilidad por permiso `plan:consultar`

### Out of Scope

- Modificaciones al endpoint backend (ya mergeado en PR #28)
- Filtros adicionales (búsqueda por nombre, paginación)
- Acciones sobre los alumnos (crear plan, enviar notificación)
- Pruebas unitarias frontend (el equipo no las mantiene; verificación manual)
- Cambios en la navegación existente (la ruta ya está definida)

## Enfoque

Seguir el patrón establecido en `features/planes` y `features/alumnos`:

1. **Service** (`features/planes/api/planes.service.ts`): agregar método `getSeguimiento(dias: number)` que retorne el contrato tipado
2. **Hook** (`features/planes/hooks/useSeguimiento.ts`): TanStack Query hook con queryKey `['planes', 'seguimiento', { dias }]`
3. **Page** (`features/alumnos/pages/SeguimientoAlumnosPage.tsx`): consumir el hook, renderizar Table con estados, manejar carga/error/vacío
4. **Router** (`App.tsx`): mapear la ruta `/alumnos-sin-plan-o-por-vencer` a la nueva página

**Contrato backend** (fijo, no se modifica):
```typescript
GET /api/planes/seguimiento?dias=N
Response: {
  items: [{
    alumno: { id: number, nombre: string },
    estado: 'sin_plan' | 'por_terminar',
    fechaFin: string | null
  }]
}
```

**Reglas de negocio** (aplicadas por backend):
- `sin_plan`: alumno sin plan vigente (incluso si tiene plan futuro)
- `por_terminar`: plan vigente que finaliza dentro de N días, con `fechaFin`
- Backend aplica RN-40 (exclusión de próxima semana) automáticamente
- Default N=7, validación `dias >= 1`

## Trazabilidad

- **HU 5**: Consulta de alumnos sin plan o por vencer
- **RN-40**: Regla de negocio aplicada por backend (exclusión de próxima semana)
- **Permiso**: `plan:consultar` (ya definido en `permissions.ts`)

## Riesgos

| Riesgo | Probabilidad | Mitigación |
|--------|--------------|------------|
| El endpoint cambia el contrato después de merge | Baja | El contrato está fijo en PR #28; cualquier cambio requiere nuevo cambio OpenSpec |
| Performance con muchos alumnos | Baja | El endpoint ya está optimizado en backend; si crece, agregar paginación en cambio futuro |
| Confusión entre `sin_plan` y `por_terminar` | Media | Usar Badge con variantes distintas (destructive para `sin_plan`, secondary para `por_terminar`) y texto claro en español |

## Estrategia de verificación manual

Dado que el equipo no mantiene pruebas unitarias frontend, la verificación se realizará manualmente:

1. **Caso feliz**: Profesor con permiso `plan:consultar` accede a `/alumnos-sin-plan-o-por-vencer` → ve lista de alumnos con estado y fecha de fin
2. **Estado vacío**: Profesor sin alumnos en seguimiento → ve EmptyState con mensaje "Sin alumnos en seguimiento"
3. **Estado de carga**: Mientras carga → ve indicador "Cargando alumnos…"
4. **Estado de error**: Si el endpoint falla → ve Alert destructivo con mensaje de error y botón "Reintentar"
5. **Permisos**: Usuario sin `plan:consultar` no ve la opción en navegación (ya resuelto por `navigation.ts`)
6. **Responsive**: Verificar en móvil y escritorio que la tabla se lee correctamente (prioridad escritorio para Profesor)
7. **Badge visual**: Confirmar que `sin_plan` usa variante `destructive` y `por_terminar` usa `secondary` o `default`
8. **Fecha de fin**: Solo se muestra cuando `estado === 'por_terminar'` y `fechaFin !== null`

**Comandos de verificación**:
```bash
yarn typecheck  # Debe pasar sin errores
yarn lint       # Debe pasar sin warnings nuevos
yarn dev        # Levantar frontend y probar manualmente contra backend real
```

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `src/features/planes/api/planes.service.ts` | Modified | Agregar método `getSeguimiento(dias)` |
| `src/features/planes/hooks/useSeguimiento.ts` | New | TanStack Query hook para seguimiento |
| `src/features/planes/types.ts` | Modified | Agregar tipos `SeguimientoAlumno` y `SeguimientoEstado` |
| `src/features/alumnos/pages/SeguimientoAlumnosPage.tsx` | New | Pantalla de seguimiento |
| `src/App.tsx` | Modified | Mapear ruta `/alumnos-sin-plan-o-por-vencer` a nueva página |

## Dependencies

- Backend PR #28 mergeado: endpoint `GET /api/planes/seguimiento` disponible
- Permiso `plan:consultar` ya definido en `permissions.ts`
- Ruta `/alumnos-sin-plan-o-por-vencer` ya definida en `navigation.ts`

## Success Criteria

- [ ] Profesor con `plan:consultar` puede acceder a `/alumnos-sin-plan-o-por-vencer`
- [ ] La pantalla muestra lista de alumnos con estado (`sin_plan` o `por_terminar`) y fecha de fin cuando aplica
- [ ] Estados de carga, vacío y error se manejan correctamente con componentes existentes
- [ ] `yarn typecheck` y `yarn lint` pasan sin errores ni warnings nuevos
- [ ] Verificación manual completa de los 8 casos de la estrategia
