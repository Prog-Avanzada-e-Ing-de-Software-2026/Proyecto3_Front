# Proposal

## Why

En «Entrenar», el control de pliegue del ejercicio es poco visible, la lista vacía apenas orienta al Alumno y la guía y las cargas previas ocupan espacio desde el primer render. Una tarjeta plegada más compacta y controles con texto ayudan a concentrarse en las series que se están cargando.

## What Changes

- Agregar «Completado» al pie de la tarjeta de ejercicio. Al pulsarlo, la tarjeta se pliega como con el control actual y deja visible el nombre y el acceso para reabrirla (HU 8).
- Dar a «Ejercicios realizados» un estado vacío con una explicación y acceso al catálogo. También indica que se puede agregar desde la guía (HU 8, RN-16 y RN-23).
- Incorporar iconos junto a «Guía del plan» y «Ejercicios realizados» (HU 8).
- Mostrar «Ver última carga» al agregar un ejercicio y desplegar la información cuando el Alumno lo solicite (HU 8 y HU 10).
- Abrir «Entrenar» con la guía plegada en móvil y desplegada en la vista con guía lateral (HU 8 y RN-16).
- Quitar el aviso «Filtro por categoría no disponible» del selector compartido de ejercicios y conservar la búsqueda por nombre (HU 8 y HU 10).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `registro-entrenamiento`. Ajusta el plegado de ejercicios, la consulta visual de la última carga, la presentación de las secciones y el estado inicial de la guía.

## Impact

El cambio afecta a la pantalla `/entrenar` del Alumno. La eliminación del aviso se aplica a todos los usos del selector compartido. El registro consume los endpoints existentes `GET /api/alumnos/me`, `GET /api/planes/vigente/:alumnoId`, `GET /api/ejercicios`, `GET /api/entrenamientos/ultima-carga/:ejercicioId` y `POST /api/entrenamientos`. Los estados de consulta y error siguen usando las respuestas de estos endpoints.

El delta parte de `register-training` e `improve-training-registration`, cambios completos que todavía esperan consolidación en las especificaciones principales.

## Fuera de alcance

Validación y confirmación final del registro, reglas de negocio, permisos, contratos de API y la consulta de última carga del historial.
