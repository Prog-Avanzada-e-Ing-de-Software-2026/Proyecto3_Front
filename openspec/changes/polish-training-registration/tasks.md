# Tasks

## 1. Presentación del formulario

- [x] 1.1 Escribir primero las pruebas de «Orientación cuando todavía no hay ejercicios» y aplicar el estado vacío con el acceso al catálogo. Verificar el vacío inicial, la adición desde ambos orígenes, la vuelta al vacío y el foco tras retirar el último ejercicio.
- [x] 1.2 Incorporar la iconografía de «Identificación visual de la guía y de los ejercicios». Revisar ambos encabezados en móvil y escritorio y comprobar que sus nombres accesibles se conservan.
- [x] 1.3 Escribir primero la regresión de «Búsqueda por nombre en el selector de ejercicios». Quitar el aviso en el selector compartido y verificar que la búsqueda sigue mostrando resultados.

## 2. Pliegues del registro

- [x] 2.1 Escribir primero las pruebas de «Contraer y expandir la guía y los ejercicios» para el pliegue inicial de la guía. Implementar los estados según el ancho y comprobar que al reabrir se conservan el día y la semana.
- [x] 2.2 Escribir primero las pruebas de la tarjeta para el mismo requisito. Implementar el encabezado compacto y «Completado». Verificar equivalencia con el control de pliegue, foco al cerrar, ausencia de envío, conservación de los valores, independencia de la otra tarjeta y reapertura por validación.
- [x] 2.3 Escribir primero las pruebas de «Última carga de un ejercicio». Implementar el control secundario plegado inicialmente y verificar apertura, cierre, fecha, series, carga pendiente, ausencia de datos y error con el editor disponible.

## 3. Verificación integrada

- [x] 3.1 Revisar en navegador móvil y escritorio los requisitos del delta, incluidos navegación por teclado, foco y controles de pliegue. Ejecutar `yarn typecheck`, `yarn lint`, `yarn test`, `yarn format:check` y `openspec validate polish-training-registration --strict`.

## Workflow follow-up

- Consolidar primero `register-training` e `improve-training-registration` para que los requisitos base existan en la especificación principal cuando se archive este delta. Cada archivado sigue el flujo de aprobación del repositorio.
