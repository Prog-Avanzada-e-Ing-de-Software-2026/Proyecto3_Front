# Tareas

## 1. Historial en la ficha

- [x] 1.1 Conectar «Entrenamientos» de `AlumnoFicha` con la tabla pública de Entrenamientos y el ID seleccionado. Probar desde `/mis-alumnos` que «Ver ficha» y «Entrenamientos» consultan al Alumno elegido con límite inicial de 10 y que un cambio de titular reinicia el historial (Acceso del Profesor al historial en la ficha, Listado y detalle dentro de la ficha).
- [x] 1.2 Mostrar el motivo cuando el Alumno está dado de baja o la sesión carece del permiso. Probar que estos casos no disparan la consulta y que un `403` del listado o detalle muestra acceso denegado (Acceso del Profesor al historial en la ficha).
- [x] 1.3 Verificar que la tabla y el diálogo reutilizados ofrecen filtro, paginación, detalle y fotos disponibles. Ejecutar sus pruebas de carga, vacío, errores, filtro y detalle (Listado y detalle dentro de la ficha).

## 2. Verificación

- [x] 2.1 Ejecutar `openspec validate add-profesor-training-history --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`. Registrar resultados (HU 9).
- [x] 2.2 Revisar en escritorio y móvil el flujo «Ver ficha» → «Entrenamientos» → «Ver detalle» y el foco al cerrar. Con la API disponible, verificar acceso para un Profesor asignado y rechazo para un Profesor ajeno o un Alumno dado de baja (HU 9, RN-35).

## Resultados de verificación

- Frontend. Pasaron tipos y 146 pruebas con `yarn test --maxWorkers=2` en el proyecto que también contiene la HU 8. El lint conservó los cuatro avisos de tamaño de archivo en Planes.
- Formato. El chequeo global detectó diferencias de fin de línea en el checkout de Windows. El chequeo con `--end-of-line auto` pasó.
- Navegador. Chrome a 390 y 1440 px con respuestas de prueba verificó ficha, listado, foto, acceso denegado y devolución del foco a «Ver detalle» al cerrar con Escape.
- Backend. Pasaron cinco casos de integración con PostgreSQL de prueba para consulta del Profesor asignado y rechazo de recursos ajenos o del historial de un Alumno dado de baja.
