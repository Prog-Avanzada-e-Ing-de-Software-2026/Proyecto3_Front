# Propuesta

## Why

El Alumno puede consultar su plan y su historial. La HU 8 agrega el registro de los ejercicios y series realizados durante el entrenamiento para que luego pueda consultarlos y seguir su evolución.

## What Changes

- Habilitar «Entrenar» para el Alumno activo que tenga permiso de registro y un plan vigente. El servidor asigna la fecha actual y el plan vigente al finalizar (HU 8, RN-16, RN-17, RN-18 y RN-34).
- Ofrecer movilidad, core y fuerza del día elegido con las prescripciones de la semana seleccionada. Permitir omitir ejercicios de la guía y agregar ejercicios del catálogo. Día y semana permanecen en el formulario (HU 8, RN-16).
- Permitir registrar y corregir ejercicios, series y comentario mientras el entrenamiento está en curso. Mostrar la foto disponible y la última carga al agregar cada ejercicio (HU 8, HU 10, RN-21 y RN-22).
- Validar los mínimos antes de finalizar, conservar lo cargado si falla el guardado y actualizar las lecturas afectadas al confirmar el registro (HU 8, RN-21, RN-22 y RN-23).

## Capabilities

### New Capabilities

- `registro-entrenamiento` — Preparación, carga y finalización de un entrenamiento del Alumno.

### Modified Capabilities

## Impact

- Reutiliza `GET /api/alumnos/me`, `GET /api/planes/vigente/:alumnoId`, `GET /api/ejercicios` y `GET /api/entrenamientos/ultima-carga/:ejercicioId`. La consulta de plan depende de [Proyecto3_Back #20](https://github.com/Prog-Avanzada-e-Ing-de-Software-2026/Proyecto3_Back/pull/20) y su integración en el frontend parte de [Proyecto3_Front #11](https://github.com/Prog-Avanzada-e-Ing-de-Software-2026/Proyecto3_Front/pull/11).
- La finalización depende de `POST /api/entrenamientos`, acordado en FullContext y desarrollado en el cambio `register-entrenamiento` del backend. Mientras la escritura no esté disponible en el entorno, la interfaz explica que el registro todavía no se puede finalizar. Una falla de guardado conserva el formulario.

## Fuera de alcance

- Borradores persistidos, edición de entrenamientos finalizados y cambios en el contrato de lectura de Planes o en la vista de historial.
- Implementación de las validaciones autoritativas y de la escritura en la base de datos. Se coordinan con el cambio de backend.
