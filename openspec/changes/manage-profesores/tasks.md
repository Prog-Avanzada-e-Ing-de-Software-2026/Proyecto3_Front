# Tasks

## 1. Contrato y nómina

- [ ] 1.1 Usar el conteo de alumnos activos asignados en tabla y modal de baja. Caso con alumnos activos y dados de baja (HU 21, HU 30).
- [ ] 1.2 Conectar navegación y acceso por rol, filtros, paginación y estados. Casos de acceso directo, búsqueda combinada, cambio de tamaño y página vacía (HU 30).

## 2. Operaciones

- [x] 2.1 Integrar alta y edición de profesores activos y dados de baja con el formulario compartido. Casos de fechas, DNI con ceros iniciales y duplicados (HU 17, HU 19).
- [x] 2.2 Integrar baja y reactivación con confirmación. Casos de conteo, cancelación, error y éxito (HU 21, HU 31).

## 3. Verificación

- [ ] 3.1 Verificar OpenSpec, tipos, lint y formato. Revisar teclado, foco y presentación en móvil y escritorio (HU 17, HU 19, HU 21, HU 30, HU 31).

## Evidencia

- La verificación con la API real requiere que `cantidadAlumnos` cuente solo alumnos activos asignados y que el PUT acepte profesores dados de baja.
- Chrome con API simulada mostró los filtros combinados, el tamaño de página, los modales a 1440 y 390 px, la cancelación por teclado, la restitución del foco, el DNI con ceros iniciales, el envío de fecha de ingreso y el error de email duplicado. Confirmó el PUT de un profesor dado de baja, el conteo de activos en el modal, las solicitudes de baja y reactivación y la recarga posterior.
- Typecheck, lint, build y formato de archivos tocados pasaron. El formato global pasa al admitir los saltos de línea del checkout de Windows. Las suites automatizadas quedaron sin ejecutar.
