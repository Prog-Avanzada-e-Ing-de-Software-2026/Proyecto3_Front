# Tasks

## 1. Integración y consultas

- [x] 1.1 Integrar ambos accesos y consultas por titular (HU 11–13). Verificar las rutas HTTP con sesión y alumno distintos y el cambio de ficha.
- [x] 1.2 Implementar los períodos argentinos y validar ambos extremos (HU 11, HU 13). Probar cierre de mes, rango vacío e invertido.
- [x] 1.3 Mostrar asistencias, agrupación y detalle (HU 11). Verificar fechas repetidas, conteo cero y alternancia de vista.
- [x] 1.4 Conectar el selector y el récord histórico (HU 12). Probar la mejor serie histórica, ausencia de récord y ejercicio no disponible.
- [x] 1.5 Mostrar evolución y variación del servidor (HU 13). Probar cambio de agrupación, peso nulo y períodos con cero, una o varias sesiones.

- [x] 1.6 Verificar que el gráfico de evolución priorice el peso y use cantidad para series sin carga positiva (HU 13).

## 2. Verificación

- [x] 2.1 Verificar las tres historias en móvil y escritorio y ejecutar suites, formato, compilación y validación estricta del cambio.

## 3. Refinamiento de HU 13 y RN-42

- [x] 3.1 Adaptar el contrato del cliente y el resumen a los dos extremos. Probar cero, uno y varios entrenamientos, incluido el caso en que ambos extremos difieren del único punto agrupado.
- [x] 3.2 Presentar el intervalo en el tooltip. Verificar semana, mes, modo predeterminado y acceso por teclado, conservando la fecha real en el eje y la lista.
- [x] 3.3 Ejecutar las verificaciones del repositorio y comprobar el gráfico con la respuesta actualizada del backend.

## 4. Aclaraciones de seguimiento aprobadas

- [x] 4.1 Mostrar fechas completas en el tooltip de asistencias sin separadores de años (Identificar el intervalo de asistencias en el gráfico, HU 11). Probar semana entre años y meses de distintos años por puntero y teclado.
- [x] 4.2 Agregar botones de información de récord y evolución con las reglas RN-41 y RN-42 (Explicar las consultas de seguimiento). Probar apertura por clic y teclado, cierre, devolución del foco y disponibilidad sin ejercicio o sin resultados.
- [x] 4.3 Ejecutar typecheck, lint, tests, formato y validación estricta; verificar los ajustes en móvil y escritorio. Conservar documentada la deuda de rendimiento sin cambiar la consulta ni reducir puntos. Evidencia y limitaciones en design.md.

## 5. Correcciones de revisión

- [x] 5.1 Reutilizar RangoFechasForm en PeriodoForm para eliminar la duplicación y usar React Hook Form con Zod. Verificar validación y que el período consultado solo cambie al aplicar.
- [x] 5.2 Ejecutar typecheck, lint, tests, formato y validación estricta del cambio.

## 6. Ajustes finales de revisión

- [x] 6.1 Evitar que los intervalos con cero asistencias se dibujen como barras positivas y verificar el gráfico.
- [x] 6.2 Confirmar etiquetas abreviadas y tooltip con fechas completas en períodos que cruzan años; ejecutar verificaciones y validación estricta.

## Correcciones de presentación aprobadas

- [x] Mostrar el intervalo completo una sola vez en el tooltip de asistencias y conservar fecha real e intervalo en evolución. Verificar con puntero y teclado, incluyendo intervalos entre años (HU 11 y HU 13).
- [x] Mostrar únicamente el botón de información de la sección activa de Récord o Evolución, sin apertura automática y disponible antes de elegir ejercicio o sin resultados. Verificar navegación, apertura y cierre (HU 12–13).
- [x] Verificar typecheck, lint, suite general y validación estricta. Pasaron 196 pruebas en 50 archivos y 28 focalizadas; lint finalizó con seis advertencias. La revisión en navegador de componentes reales con datos simulados comprobó escritorio y móvil de 375 × 812, tooltip sin duplicación por teclado y ayuda visible únicamente en la sección activa. La vista temporal se retiró al terminar; no se verificó con datos reales del backend.
