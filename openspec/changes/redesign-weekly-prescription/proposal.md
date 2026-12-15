# Proposal: redesign-weekly-prescription

## Why

En el constructor de plan («Nuevo plan»), la configuración ocupaba una columna lateral, los bloques de ejercicios desperdiciaban altura y la prescripción semanal no siempre quedaba visible en una pantalla desktop de 1920x1080 sin scrollear. Además, «Copiar de» y «Comentario» competían por espacio dentro de la configuración en lugar de estar accesibles desde la cabecera. El equipo pidió un refactor de layout desktop-first que muestre las tres secciones completas sin perder comportamiento ni estética.

## What Changes

- **Cabecera:** mantener «← Nuevo plan» a la izquierda y agrupar a la derecha `Copiar de`, `Comentario`, `Cancelar` y `Guardar` en una sola línea. `Copiar de` abre un diálogo con el selector de planes propios y su texto de ayuda; `Comentario` abre un diálogo con el textarea de comentario opcional. Cada botón muestra un indicador visual cuando su campo tiene contenido.
- **Configuración:** barra compacta de una sola fila con `Alumno`, `Objetivo`, `Fecha desde`, `Duración` y `Días` (`grid-cols-5`, `gap-3`, controles de altura reducida y título discreto).
- **Área principal en dos columnas:** a la izquierda, `Movilidad` y `Core` lado a lado y debajo la barra de días con el bloque de fuerza activo; a la derecha, `Prescripción semanal` en una columna fija con `position: sticky`.
- **Prescripción semanal:** tabla compacta de cinco columnas (`Sem`, `Series`, `Cantidad`, `RIR`, `Desc. (s)`) con filas `S1` a `S12`, inputs compactos e internos al ancho de la columna, contenedor con scroll vertical máximo y encabezado fijo.
- Conservar nombres de campo, validaciones, mensajes de error, `aria-label` y payload del formulario.

### Fuera de alcance

- Cambios de dominio, reglas de negocio, esquemas Zod, contratos HTTP, endpoints, permisos o envío del plan.
- Optimización mobile-first; el flujo queda optimizado para escritorio de 1280 px o más, manteniendo un apilado utilizable en pantallas angostas.
- Agregar dependencias o estilos globales.
- Cambiar la estructura de datos de `prescripcionesSemanales` o la forma en que se copia un plan.

## Capabilities

### New Capabilities

- `interfaz-prescripcion-semanal`: presentación desktop-first del constructor de plan, incluida la cabecera con acciones secundarias, la barra de configuración y la tabla de prescripción semanal con columna fija.

### Modified Capabilities

Ninguna: los requisitos funcionales de la configuración y la prescripción semanal (HU 1, RN-01 a RN-07) no cambian.

## Impact

- **Código:** `PlanBuilderForm.tsx`, `PlanBuilderHeader.tsx`, `PlanBaseFields.tsx`, `BloquesCompartidos.tsx`, `BloqueEjercicios.tsx` y `PrescripcionesEditor.tsx`.
- **Contratos y API:** sin cambios; se conservan `prescripcionesSemanales` y sus campos `series`, `cantidadObjetivo`, `rir` y `segundosDeDescanso`.
- **Dependencias:** ninguna; se reutilizan `Card`, `Input`, `Button`, `Dialog`, `FieldError`, `CopiaOrigenField`, `ComentarioField` y Tailwind CSS 4.
- **Accesibilidad:** los diálogos usan el `Dialog` nativo existente; cada celda de la tabla conserva su `aria-label` descriptivo y `aria-invalid`; las acciones de la cabecera siguen siendo alcanzables por teclado.
- **Pruebas:** se actualizan las pruebas existentes del constructor para abrir los diálogos de copia y comentario y para el nuevo rótulo `S1`/`S6` de la tabla; se ejecuta la suite completa.
