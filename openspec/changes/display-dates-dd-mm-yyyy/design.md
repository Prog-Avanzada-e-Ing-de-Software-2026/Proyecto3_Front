# Design: Fechas de formularios en dd/mm/yyyy

## Technical Approach

Se reutiliza `FechaInput` (texto visible `dd/mm/aaaa` que abre un `type="date"` oculto con `showPicker` al hacer clic sobre el campo) en los campos de fecha de calendario. Los formularios guardan el texto visible y los esquemas Zod lo transforman a ISO para validar y enviar. Los valores iniciales ISO se convierten a `dd/mm/aaaa` con `formatDateDisplay`. Los atributos `min`/`max` se pasan también al input oculto para conservar las restricciones del calendario.

## Architecture Decisions

| # | Decisión | Alternativas | Elección y razón |
|---|----------|--------------|------------------|
| 1 | Reutilizar `FechaInput` | (a) nuevo componente; (b) mantener `type="date"` | Ya existe para filtros, fija el formato visible y conserva el calendario nativo con `showPicker`. |
| 2 | Esquemas transforman `dd/mm/aaaa` a ISO | (a) guardar ISO y mostrar con estado local; (b) cambiar contrato a dd/mm/yyyy | Mantiene el contrato ISO del backend y reutiliza el patrón de `RangoFechasForm`; evita estados duplicados. |
| 3 | Esquema compartido de fecha de nacimiento | (a) duplicar en alumnos y profesores | Misma regla y mensajes en ambos formularios; vive en `src/lib/fecha-nacimiento.schema.ts`. |
| 4 | Plan: `fechaDesde` visible y `Fecha hasta` de solo lectura también en texto `dd/mm/aaaa` | (a) solo el editable; (b) mantener ISO en hasta | Consistencia visual; el cálculo en vivo convierte el texto visible a ISO antes de aplicar la fórmula. |

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `src/lib/fechas-locales.ts` | Modify | Helpers `formatDateDisplay` y `parseDateDisplay`. |
| `src/lib/fecha-nacimiento.schema.ts` | Create | Validación y transformación compartida de fecha de nacimiento. |
| `src/components/forms/FechaInput.tsx` | Modify | Propaga `min`, `max`, `disabled` y `readOnly` al input visible/calendario. |
| `src/features/planes/schemas/plan.schema.ts` | Modify | `fechaDesde` en `dd/mm/aaaa` con transformación a ISO y validación de fecha pasada. |
| `src/features/planes/components/plan-copy.ts` | Modify | Precarga `fechaDesde` en formato visible al editar. |
| `src/features/planes/components/PlanBaseFields.tsx` | Modify | Usa `FechaInput` y muestra «Fecha hasta» como `dd/mm/aaaa`. |
| `src/features/alumnos/schemas/alumno-form.schema.ts` | Modify | Usa el esquema compartido de nacimiento. |
| `src/features/alumnos/components/AlumnoDatosFields.tsx` | Modify | Usa `FechaInput` para nacimiento. |
| `src/features/alumnos/components/AlumnoForm.tsx` | Modify | Precarga nacimiento en formato visible. |
| `src/features/profesores/schemas/profesor-form.schema.ts` | Modify | Usa el esquema compartido de nacimiento. |
| `src/features/profesores/components/ProfesorDatosFields.tsx` | Modify | Usa `FechaInput` para nacimiento. |
| `src/features/profesores/components/ProfesorForm.tsx` | Modify | Precarga nacimiento en formato visible. |

## Testing Strategy

- Pruebas de esquemas (formato inválido, transformación a ISO, fecha futura/pasada).
- Pruebas de formulario y ficha (valor visible `dd/mm/aaaa`, `min`/`max`, envío ISO).
- Al cierre: `openspec validate display-dates-dd-mm-yyyy --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`.

## Risks

| Riesgo | Mitigación |
|--------|------------|
| Enviar texto visible en lugar de ISO | Los esquemas transforman y las pruebas verifican el body con ISO. |
| Edición de plan con fecha original pasada | El esquema de edición recibe la fecha original ISO y la exceptúa de la regla de fecha anterior a hoy. |
| Calendario sin restricciones | `FechaInput` pasa `min`/`max` al input `type="date"` oculto. |
