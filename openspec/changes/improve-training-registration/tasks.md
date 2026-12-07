# Tareas

## 1. Navegación y protección del borrador

- [x] 1.1 Adaptar el enrutador para habilitar el bloqueo con las rutas existentes. Probar navegación normal, acceso directo y redirecciones de sesión (Advertir al salir con un entrenamiento en curso).
- [x] 1.2 Probar primero e incorporar el diálogo de salida. Cubrir ejercicio o comentario sin guardar, continuar editando, descartar, volver a un formulario vacío y navegación libre después de un guardado confirmado (Advertir al salir con un entrenamiento en curso).

## 2. Confirmación de registro

- [x] 2.1 Agregar la confirmación posterior a la validación. Probar que un formulario inválido muestra sus errores, que cancelar conserva el borrador y que solo «Registrar entrenamiento» hace el POST (Confirmar antes de registrar un entrenamiento).
- [x] 2.2 Probar el envío único, el estado pendiente y el manejo de un rechazo con el borrador intacto. Comprobar que una navegación pendiente durante el envío no abre un segundo diálogo (Confirmar antes de registrar un entrenamiento).

## 3. Secciones plegables

- [x] 3.1 Permitir contraer y expandir la guía. Probar que se conservan día, semana y prescripción (Contraer y expandir la guía y los ejercicios).
- [x] 3.2 Hacer plegable cada tarjeta de ejercicio. Probar independencia entre tarjetas, conservación de las series y reapertura con foco adecuado al corregir un campo inválido (Contraer y expandir la guía y los ejercicios).

## 4. Verificación

- [x] 4.1 Correr validación estricta de OpenSpec, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`. Registrar los resultados.
- [x] 4.2 Revisar en móvil y escritorio el aviso de salida, el modal de registro y el plegado de la guía y tarjetas. Verificar el recorrido con teclado y que el foco vuelva a un control útil al cerrar cada diálogo (HU 8).

## Resultados de verificación

- Pasaron la validación estricta de OpenSpec, tipos y 149 pruebas con `yarn test --maxWorkers=2`. El lint conservó los cuatro avisos de tamaño de archivo en Planes.
- El chequeo global de formato informó diferencias en archivos con finales de línea de Windows. Pasó con `--end-of-line auto`.
- En Chrome a 390 y 1440 px, con respuestas HTTP de prueba, se verificaron el aviso al salir, Atrás, la conservación y el descarte del borrador, el cierre con Escape, la confirmación antes del envío, la corrección después de un rechazo, el plegado y el foco de los campos inválidos.
