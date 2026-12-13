# Proposal: redesign-attendance-history

## Why

La sección Seguimiento → Asistencias (HU 11) hoy mezcla una lista simple de fechas, una tabla genérica para los agrupamientos y un detalle desplegable sin jerarquía visual. El equipo aprobó un rediseño de presentación que convierta las fechas y los intervalos en un registro de actividad compacto y consistente, sin cambiar datos, consultas ni reglas de negocio.

## What Changes

- Envolver los filtros de período y agrupamiento en una superficie coherente con el tema, conservando `RangoFechasForm`, sus etiquetas, validación y comportamiento.
- Agregar un encabezado de resultados con el período aplicado, el total de entrenamientos (`data.fechas.length`) y la etiqueta singular/plural, visible también cuando el total es cero.
- Reemplazar la lista individual por un registro compacto dentro de un único contenedor: ficha de calendario con mes abreviado y día, más la fecha completa con día de la semana en español de Argentina. Una fila por entrenamiento, sin deduplicar fechas repetidas.
- Reemplazar la tabla de agrupamientos por filas compactas:
  - Semana: icono `CalendarRange` y etiqueta `Semana del dd/mm/aaaa al dd/mm/aaaa`, sin numeración ni subtítulo.
  - Mes: ficha con icono `Calendar` y mes abreviado, título «Mes de aaaa» y el rango real como texto secundario.
  - Cantidad a la derecha con color lima si es mayor que cero y neutro si es cero, conservando todos los intervalos de la API.
- Mantener `ListaGrafico`, el gráfico de barras y sus etiquetas abreviadas/tooltips; el rediseño solo aplica a la vista Lista.
- Conservar el detalle desplegable «Ver fechas de asistencia (N)» con icono `CalendarDays`, chevron de estado y el registro compacto reutilizado, solo cuando hay agrupamiento y fechas.
- Mantener el estado vacío, carga, error, reintento, permisos y los tres modos de agrupamiento existentes.

### Fuera de alcance

- Cambios de dominio, reglas de negocio, contratos HTTP, endpoints, permisos, consultas o invalidaciones.
- Cálculos nuevos (rachas, porcentajes, promedios, días distintos) o reconstrucción de semanas y cantidades.
- Cambios globales en `DataChart`, `ListaGrafico`, `PeriodoForm`, `RangoFechasForm`, `Card`, `Button` o `EmptyState` que afecten otras pantallas.
- Nuevas bibliotecas, recursos externos, tests automatizados nuevos, gráficos alternativos o animaciones decorativas.
- Modificar Récord, Evolución, Mi plan o Inicio.

## Capabilities

### New Capabilities

- `seguimiento-asistencias`: presentación del historial de asistencias por período, agrupamiento y detalle, conservando los datos y la semántica de HU 11 y RN-40.

### Modified Capabilities

Ninguna: los requisitos funcionales de HU 11/RN-40 no cambian; el cambio es visual.

## Impact

- **Código:** `src/features/seguimiento/components/AsistenciasSection.tsx`, nuevos `AsistenciasResumen.tsx`, `AsistenciasList.tsx` y `AsistenciasAgrupadasList.tsx`, y un helper de formato local si hace falta.
- **Contratos y API:** sin cambios; se conservan `Asistencias`, `PeriodoSeguimiento` y `Agrupamiento`.
- **Dependencias:** ninguna; se reutilizan React, Tailwind, Lucide y los componentes existentes.
- **Accesibilidad:** las filas son informativas y no interactivas; se conservan `<time>`, el detalle nativo de teclado y los nombres accesibles.
- **Pruebas:** se ejecuta la suite existente; no se agregan pruebas automatizadas nuevas.
