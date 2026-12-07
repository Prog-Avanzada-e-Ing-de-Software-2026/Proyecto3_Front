# Tareas

## 1. Acceso y plan vigente

- [x] 1.1 Integrar «Entrenar» con la sesión y el permiso de registro. Probar la navegación y el acceso directo con y sin permiso (Acceso al registro).
- [x] 1.2 Resolver el perfil del Alumno y consultar su plan vigente antes de habilitar el editor. Probar carga, plan vigente, ausencia explícita de plan, rechazo de acceso y reintento tras un fallo (Acceso al registro).

## 2. Guía y entrenamiento en curso

- [x] 2.1 Presentar los selectores de día y semana y los bloques con sus prescripciones. Probar que cambiar la guía actualiza las prescripciones y conserva ejercicios, series y comentario (Guía del plan vigente).
- [x] 2.2 Integrar la selección desde guía y catálogo, las fotos y la eliminación de ejercicios. Probar ejercicio fuera del plan, duplicado entre orígenes, carga y error de catálogo, ausencia de resultados y apertura de foto (Ejercicios realizados y fotos).
- [x] 2.3 Mostrar fecha y series de la última carga de cada ejercicio agregado. Probar los dos orígenes y las respuestas con datos, vacía y fallida, manteniendo la edición habilitada (Última carga de un ejercicio).
- [x] 2.4 Agregar edición de series y comentario con validación Zod. Probar entrenamiento vacío, ejercicio sin series, cantidad inválida, peso negativo, peso cero, peso ausente y corrección de entradas (Edición y validación antes de finalizar).

## 3. Finalización

- [x] 3.1 Integrar la mutación con el contrato confirmado del backend. Probar el cuerpo con ejercicios, series y comentario opcional, y comprobar que alumno, fecha, plan, día y semana quedan fuera de la petición (Edición y validación antes de finalizar, Guía del plan vigente y Confirmación y recuperación del registro).
- [x] 3.2 Confirmar con los datos del servidor, limpiar el formulario e invalidar historial y última carga. Probar el envío único mientras está pendiente y el éxito cuando el servidor asigna otro plan vigente (Confirmación y recuperación del registro).
- [x] 3.3 Resolver los errores de guardado. Probar conservación del formulario en rechazos y fallas recuperables, el reintento y el bloqueo con nueva consulta tras la falta de plan (Confirmación y recuperación del registro y Acceso al registro).

## 4. Verificación

- [x] 4.1 Ejecutar `openspec validate register-training --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`. Registrar resultados y avisos de cada verificación.
- [x] 4.2 Probar en móvil y escritorio el acceso, teclado, guía, fotos, corrección y confirmación. Con la API disponible, comprobar que el registro aparece en historial y última carga y que un Alumno sin plan no puede guardarlo (HU 8).

## Resultados de verificación

- Frontend. OpenSpec estricto, tipos y 141 pruebas con `yarn test --maxWorkers=2` verificados. Lint terminó con cuatro avisos preexistentes por tamaño en Planes.
- Formato. El chequeo global detectó diferencias de fin de línea en archivos ajenos a la HU. Pasaron el chequeo global con `--end-of-line auto` y el chequeo de los artefactos de OpenSpec.
- Navegador. Chrome a 390 y 1440 px con respuestas de prueba verificó navegación por teclado, guía, fotos, catálogo, corrección, finalización, historial y bloqueo por falta de permiso o plan.
- Backend. Pasaron las nueve pruebas de integración de HU 8 con PostgreSQL de prueba. Cubren el alta, su visibilidad en historial y última carga, y el rechazo sin plan vigente.
