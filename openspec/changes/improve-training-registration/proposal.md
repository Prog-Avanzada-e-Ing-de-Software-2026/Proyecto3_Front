# Propuesta

## Why

En «Entrenar» se pueden perder series sin guardar al cambiar de sección. Una vez confirmado, el entrenamiento es inmutable. La guía y las tarjetas también ocupan espacio mientras el Alumno edita una serie o revisa otra parte del formulario.

## What Changes

- Advertir antes de salir de «Entrenar» por la navegación interna cuando haya un borrador. Permitir seguir editando o salir y descartarlo (HU 8).
- Pedir confirmación antes de registrar un formulario válido e informar que el entrenamiento finalizado no admite modificaciones ni eliminación (HU 8, RN-23 y RN-24).
- Permitir contraer de forma independiente la guía y cada tarjeta de ejercicio realizado, conservando la selección de guía y las series ingresadas (HU 8, RN-16).

## Capabilities

### New Capabilities

### Modified Capabilities

- `registro-entrenamiento` — Agrega protección del borrador, confirmación previa y secciones plegables a la capacidad introducida en `register-training`.

## Impact

Se reutilizan las lecturas de perfil, plan vigente, catálogo y última carga previstas en `register-training`. La confirmación usa el mismo `POST /api/entrenamientos`. La interfaz conserva el borrador e informa el error si el guardado falla o el endpoint está indisponible.

## Fuera de alcance

Persistir borradores, avisar al recargar o cerrar el navegador, editar o eliminar entrenamientos registrados y cambiar los contratos del backend.
