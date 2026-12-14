# Proposal: redesign-weekly-prescription

## Why

En el constructor de plan, la sección «Configuración» ocupa una columna lateral angosta y la «Prescripción semanal» se presenta en una tabla o grilla comprimida donde los valores numéricos no se leen con comodidad. El equipo pidió reacomodar ambas secciones sin cambiar el comportamiento del formulario: configuración como barra horizontal arriba de los ejercicios y prescripción semanal con una fila por semana.

## What Changes

- Pasar «Configuración» de una columna lateral a una barra horizontal de ancho completo arriba de la sección de ejercicios, con sus campos distribuidos en grilla adaptable.
- Mostrar «Prescripción semanal» debajo de los bloques de ejercicios con una fila por cada semana; cada fila presenta la etiqueta «Semana N» y los cuatro campos Series, Cantidad, RIR y Descanso (s) acomodados horizontalmente a lo ancho de la fila.
- En pantallas angostas, los campos de cada fila se apilan en dos columnas para conservar la legibilidad.
- Conservar los mismos nombres de campo, validaciones, mensajes de error, `aria-label` y valores del formulario; no cambia el contrato con la API.

### Fuera de alcance

- Cambios de dominio, reglas de negocio, esquemas Zod, contratos HTTP, endpoints, permisos o envío del plan.
- Modificar `BloquesCompartidos`, `DiasFuerzaEditor`, `PlanDetalle` u otras pantallas.
- Agregar dependencias, componentes compartidos nuevos o estilos globales.
- Cambiar la estructura de datos de `prescripcionesSemanales` o la forma en que se copia un plan.

## Capabilities

### New Capabilities

- `interfaz-prescripcion-semanal`: presentación legible y responsive de la configuración y el editor de prescripción semanal en el constructor de plan, conservando su comportamiento y validación.

### Modified Capabilities

Ninguna: los requisitos funcionales de la configuración y la prescripción semanal (HU 1, RN-01 a RN-07) no cambian.

## Impact

- **Código:** `src/features/planes/components/PlanBaseFields.tsx`, `src/features/planes/components/PlanBuilderForm.tsx` y `src/features/planes/components/PrescripcionesEditor.tsx`.
- **Contratos y API:** sin cambios; se conservan `prescripcionesSemanales` y sus campos `series`, `cantidadObjetivo`, `rir` y `segundosDeDescanso`.
- **Dependencias:** ninguna; se reutilizan `Card`, `Input`, `FieldError` y Tailwind CSS 4.
- **Accesibilidad:** cada semana es un `fieldset` con `legend` «Semana N»; cada campo tiene etiqueta propia y conserva su `aria-label` descriptivo y `aria-invalid`.
- **Pruebas:** se ejecuta la suite existente del constructor; el cambio es de presentación y no altera el comportamiento observable ya cubierto.
