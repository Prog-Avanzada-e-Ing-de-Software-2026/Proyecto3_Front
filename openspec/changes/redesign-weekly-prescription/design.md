# Design: redesign-weekly-prescription

## Contexto

`PlanBuilderForm` ubicaba `PlanBaseFields` en una columna lateral de `280px` y `PrescripcionesEditor` en una tercera columna de `320px` con una tabla de cinco columnas. Los campos numéricos quedaban comprimidos y el formulario ocupaba tres columnas con poco ancho útil para leer valores.

## Decisión

1. **Configuración como barra:** `PlanBaseFields` se renderiza a ancho completo encima del bloque de ejercicios. Su grilla interna pasa de una columna estrecha a `md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5`; Comentario y Copia de origen ocupan dos columnas para conservar su legibilidad.
2. **Ejercicios debajo:** `BloquesCompartidos` y `DiasFuerzaEditor` quedan en una columna de ancho completo debajo de la configuración.
3. **Prescripción con una fila por semana:** `PrescripcionesEditor` debajo de los ejercicios muestra un `fieldset` por semana con `legend` «Semana N». En escritorio cada fila usa `md:grid-cols-4` para repartir los cuatro campos a lo ancho. En móvil los campos se reparten en dos columnas.
4. **Formulario intacto:** se conservan `register` con los mismos paths (`prescripcionesSemanales.{indice}.{campo}`), `valueAsNumber`, validaciones de Zod, `FieldError` y los `aria-label` que usan los tests existentes. Los campos se extraen a un componente local `CampoPrescripcion` para no repetir markup.

## Alternativas descartadas

- **Mantener la columna lateral de configuración:** deja poco ancho para el editor de ejercicios y no cumple el reacomodo pedido.
- **Volver a una tabla de prescripción:** con cinco columnas los inputs quedan apretados; filas con cuatro campos repartidos a lo ancho conservan legibilidad.
- **Duplicar markup para móvil y escritorio:** dos inputs con el mismo `name` compiten en react-hook-form; se descarta.

## Archivos afectados

- `src/features/planes/components/PlanBaseFields.tsx`: grilla horizontal adaptable de la configuración.
- `src/features/planes/components/PlanBuilderForm.tsx`: configuración arriba de ejercicios; prescripción debajo.
- `src/features/planes/components/PrescripcionesEditor.tsx`: una fila por semana con los cuatro campos a lo ancho.

## Riesgos

- **Pérdida de accesibilidad o de nombres usados por tests:** se conservan `aria-label`, `FieldError`, agrupación por semana y el orden de tabulación; se verifica con la suite existente.
- **Regresión en móvil:** configuración y filas de prescripción usan hasta dos columnas en pantallas angostas; se revisa que no haya recortes ni scroll horizontal.

## Estrategia de pruebas

El cambio es de presentación y no altera el comportamiento del formulario. Se ejecutan `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn test` y `yarn build`, y se verifica que las pruebas existentes de edición y copia de prescripciones siguen pasando.
