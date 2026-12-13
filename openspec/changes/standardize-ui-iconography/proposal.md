# Proposal: standardize-ui-iconography

## Why

La interfaz ya está funcional y desplegada, pero las acciones de las tablas, tarjetas, navegación y formularios alternan entre botones de texto, iconos aislados y recursos SVG dispares. Eso ocupa ancho en las columnas de acciones, hace que la misma operación se vea distinta según la pantalla y deja sin icono acciones frecuentes. Unificar la iconografía con Lucide React, sin cambiar el comportamiento, mejora la legibilidad y la identificación visual sin comprometer el MVP ni las reglas de negocio.

## What Changes

- Adoptar Lucide React como única biblioteca de iconos funcionales, con una correspondencia estable entre acción y icono (por ejemplo `Pencil` para modificar, `Eye` para consultar, `UserMinus`/`UserCheck` para baja/reactivación, `Trash2` para eliminar).
- Convertir las acciones secundarias repetitivas de las nóminas y listados en botones exclusivamente icónicos de 16 px, con nombre accesible, ayuda contextual y área interactiva de 44 × 44 px.
- Reutilizar el botón compartido para esas acciones y, si el relevamiento confirma que no existe un equivalente, incorporar un envoltorio mínimo de botón con icono.
- Acompañar con iconos las acciones principales y de importancia (nuevo, guardar, volver, buscar, ver ficha, finalizar entrenamiento), manteniendo el texto visible.
- Incorporar iconos en estados vacíos, búsquedas sin resultados, errores y confirmaciones de éxito reutilizando los componentes de feedback existentes.
- Mantener los iconos de navegación existentes y alinearlos a la semántica acordada, sin cambiar rutas, orden ni visibilidad.
- Ajustar la guía de convenciones visuales del frontend con la biblioteca, semántica, tamaños, colores, accesibilidad y reglas para conservar texto.
- Ajustar únicamente los selectores de pruebas existentes que dependan del texto visible reemplazado, conservando sus aserciones funcionales.

### Fuera de alcance

- Cambios de comportamiento funcional: rutas, permisos, condiciones de visibilidad de acciones, mutaciones, validaciones, invalidaciones de caché, contratos HTTP ni reglas de negocio.
- Operaciones, pantallas, secciones, enlaces o botones nuevos.
- Rediseño general, cambios en la identidad visual de HercFit, en la paleta o en la tipografía.
- Nuevas bibliotecas de iconos o dependencias.
- Pruebas unitarias nuevas de frontend: la estrategia vigente es prueba de Sistema manual; solo se adaptan selectores existentes.
- Modificaciones al backend o a su contrato.

## Capabilities

### New Capabilities

- `interfaz-iconografia`: representación visual coherente y accesible de las acciones existentes en navegación, listados, formularios y feedback, sin alterar su comportamiento.

### Modified Capabilities

Ninguna: `openspec/specs/` no contiene capacidades especificadas todavía y este cambio no modifica requisitos de dominio.

## Impact

- **Código afectado:** `src/components/ui/` (botón e icono reutilizable, estados vacíos), `src/components/feedback/`, `src/app/routes/navigation.ts`, `src/app/layouts/`, y componentes de las features `alumnos`, `profesores`, `planes`, `ejercicios`, `entrenamientos` y `seguimiento`.
- **Contratos y API:** sin cambios. No se agregan ni modifican endpoints, payloads, permisos ni claves de caché.
- **Dependencias:** `lucide-react` ya está instalada; no se agregan dependencias.
- **Accesibilidad:** todo botón exclusivamente icónico conserva nombre accesible, foco visible y área táctil; el texto visible se mantiene en acciones primarias, confirmaciones y navegación.
- **Documentación:** `docs/agreements/buenas_practicas.md` incorpora la convención visual e iconográfica.
- **Pruebas:** se ejecutan las suites existentes como regresión y se adaptan solo selectores que dependan de texto reemplazado. La verificación funcional es manual, por la estrategia de Sistema del equipo.
