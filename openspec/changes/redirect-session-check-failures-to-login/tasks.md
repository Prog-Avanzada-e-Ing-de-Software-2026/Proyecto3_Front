# Tasks

## 1. Redirección y mensaje

- [x] 1.1 Actualizar en RED las pruebas de integración del flujo de rutas privadas y adaptar `RequireAuth` en GREEN. Verificar espera sin redirección, redirección a `/login` ante error de conexión o 5xx y ausencia del contenido privado. Requisito «Acceso coherente a los destinos».
- [x] 1.2 Agregar en RED las pruebas del aviso en `/login` después de la redirección y en una visita directa. Mostrar la alerta en GREEN y comprobar que las credenciales se puedan enviar, que el 401 definitivo muestre el formulario sin aviso y que un ingreso exitoso después del fallo abra Inicio. Requisito «Recuperar la sesión al abrir HercFit».

## 2. Verificación

- [x] 2.1 Ejecutar `openspec validate redirect-session-check-failures-to-login --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`. Registrar los resultados de los escenarios de los dos requisitos.

La validación estricta pasó. Se ejecutaron los binarios locales de TypeScript, Oxlint, Vitest y Prettier. Pasaron el chequeo de tipos, lint, las 31 pruebas y el formato de los archivos editados. El chequeo global de formato informó diferencias preexistentes.

## 3. Tarjeta de carga

- [x] 3.1 Extender primero la prueba de espera en RED para verificar el logo y el estado accesible dentro del contenido principal. Crear en GREEN la tarjeta reutilizable con mensaje parametrizable y montarla en `RequireAuth`. Requisito «Acceso coherente a los destinos».
- [x] 3.2 Validar el cambio en modo estricto y repetir los chequeos de tipos, lint, pruebas y formato para el estado de carga. Requisito «Acceso coherente a los destinos».

Pasaron la validación estricta, el build, el chequeo de tipos, lint, las 31 pruebas y el formato de los archivos editados.
