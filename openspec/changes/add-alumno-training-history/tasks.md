# Tasks

## 1. Historial propio

- [x] 1.1 Probar primero que la página de Alumno extraiga el ID de `GET /api/alumnos/me` y habilite el listado después de recibirlo, incluso con `profesorAsignado: null`. Incorporar la query y el service de perfil. Cubrir espera, 403 y error de conexión. Requisito «Consultar el historial propio».
- [x] 1.2 Probar e implementar la tabla reusable por `alumnoId` con los estados de resultado, 10 filas iniciales, cambio de página y rango inclusivo. Verificar que un rango inválido no dispare una consulta y que otro titular no herede filtros ni filas de la vista anterior. Requisito «Consultar el historial propio».
- [x] 1.3 Probar e implementar el detalle bajo demanda con series, comentario y fotos opcionales. Verificar espera, 403/404, peso ausente o cero y retorno del foco a la fila. Requisito «Ver el detalle de un entrenamiento».

## 2. Última carga y selector

- [x] 2.1 Probar que abrir, escribir o enviar espacios no consulte el catálogo. Implementar el selector y verificar coincidencia por nombre, 10 filas iniciales, página, ficha del ejercicio, ausencia de resultados y error. Verificar el aviso de indisponibilidad de categorías con el Swagger actual. Requisito «Buscar y seleccionar un ejercicio vigente».
- [x] 2.2 Probar e implementar la consulta de última carga al seleccionar un ejercicio. Cubrir series y fecha, el resultado nulo, error y un cambio rápido de selección. Ubicarla arriba del historial. Requisito «Consultar la última carga propia de un ejercicio».

## 3. Verificación

- [x] 3.1 Ejecutar validación estricta, chequeo de tipos, lint, pruebas y formato. Verificar la jerarquía y navegación con teclado en móvil y escritorio. Confirmar que se puedan revisar el selector y el historial por separado. Requisitos de historial propio, detalle, última carga y selección.

Pasaron la validación estricta de OpenSpec, el chequeo de tipos, lint, el build, 42 pruebas y el formato de los archivos del cambio. El chequeo global de formato señaló 34 archivos ajenos al cambio con diferencias preexistentes.

En Chrome a 390 y 1440 píxeles se verificaron el listado inicial sin fechas, la búsqueda bajo demanda, la selección, la última carga y el detalle. También se comprobaron el foco del campo de búsqueda con Tab y el retorno al botón de detalle al cerrar con Escape. El navegador usó el build con respuestas interceptadas de prueba.

## 4. Tamaño de página

- [x] 4.1 Probar en ambos listados que cambiar desde la página 2 solicite la primera página con el tamaño elegido y conserve los filtros. Habilitar las opciones 5, 10, 25 y 50 en el control compartido. Requisitos «Consultar el historial propio» y «Buscar y seleccionar un ejercicio vigente».

Pasaron las 45 pruebas, tipos, lint y build. Las pruebas de ambos listados verifican el límite nuevo desde la segunda página y la conservación del filtro activo.

## 5. Formato visible del rango

- [x] 5.1 Probar en el historial que las fechas ingresadas como `dd/mm/aaaa` se envíen como `YYYY-MM-DD`, y que una fecha inexistente conserve el último listado. Requisito «Consultar el historial propio».

Pasaron las 45 pruebas, tipos, lint y build. En Chrome a 390 y 1440 píxeles se comprobó el formato visible, la fecha inicial del calendario y el parámetro ISO de la consulta.
