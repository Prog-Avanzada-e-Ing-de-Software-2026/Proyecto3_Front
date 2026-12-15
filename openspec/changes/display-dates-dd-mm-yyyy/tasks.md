# Tareas

## 1. Infraestructura compartida

- [x] 1.1 Agregar helpers de conversión entre ISO y `dd/mm/yyyy` y el esquema compartido de fecha de nacimiento (Conservar el contrato ISO y las restricciones de calendario).
- [x] 1.2 Extender `FechaInput` para propagar `min`, `max`, `disabled` y `readOnly` al control visible y al calendario (Calendario restringido).

## 2. Formularios

- [x] 2.1 Cambiar los campos de fecha del plan a texto `dd/mm/aaaa` con calendario, mostrar «Fecha hasta» en el mismo formato y convertir a ISO al validar/enviar (Mostrar fechas de calendario como dd/mm/yyyy, Envío en formato ISO).
- [x] 2.2 Cambiar la fecha de nacimiento de alumnos y profesores al mismo control y precargar los valores existentes como `dd/mm/aaaa` (Precarga de nacimiento).

## 3. Verificación

- [x] 3.1 Correr `openspec validate display-dates-dd-mm-yyyy --strict`, `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`. Registrar los resultados.

## Resultados de verificación

- `openspec validate display-dates-dd-mm-yyyy --strict`: válido.
- `yarn typecheck`: sin errores.
- `yarn lint`: sin errores; se mantienen avisos de `max-lines` en archivos preexistentes y en `AlumnoDatosFields.tsx`/`AlumnoForm.tsx`.
- `yarn test --maxWorkers=2`: 62 archivos y 261 pruebas en verde.
- `yarn format:check`: en verde.
