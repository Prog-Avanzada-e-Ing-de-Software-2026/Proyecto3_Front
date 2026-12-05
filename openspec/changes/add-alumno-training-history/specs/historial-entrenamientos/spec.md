# Spec Delta

## Purpose

Permitir que el Alumno consulte sus entrenamientos y recupere la carga que usó la última vez en un ejercicio.

## ADDED Requirements

### Requirement: Consultar el historial propio

La pantalla de Historial SHALL mostrar solo los entrenamientos del Alumno autenticado y activo, con fecha y plan asociado, del más reciente al más antiguo. Trazabilidad: HU 9, RN-28 y RN-35.

#### Scenario: Abrir Historial

- **GIVEN** un Alumno activo, incluso si carece de profesor asignado
- **WHEN** abre Historial
- **THEN** se informa la carga y después se muestra automáticamente la primera página de hasta 10 entrenamientos propios, sin requerir fechas
- **AND** puede recorrer las páginas del resultado

#### Scenario: Cambiar el tamaño de página

- **GIVEN** un listado de entrenamientos con resultados
- **WHEN** el Alumno elige 5, 10, 25 o 50 filas por página
- **THEN** el listado vuelve a la primera página con el tamaño elegido y conserva el rango aplicado

#### Scenario: Filtrar por fecha

- **GIVEN** que el Alumno ingresó una fecha Desde, Hasta o ambas en formato visible `dd/mm/aaaa`
- **WHEN** aplica un rango válido
- **THEN** se muestra la primera página de entrenamientos dentro de los días indicados, incluidos los extremos

#### Scenario: Rango inválido

- **GIVEN** que la fecha Desde es posterior a Hasta
- **WHEN** el Alumno intenta aplicar el rango
- **THEN** se indica el error de fechas y se conserva el último listado válido

#### Scenario: Sin resultados

- **GIVEN** una consulta autorizada
- **WHEN** no hay entrenamientos propios o dentro del rango aplicado
- **THEN** se indica el estado vacío correspondiente

#### Scenario: Error o acceso denegado

- **GIVEN** una consulta de perfil o historial iniciada
- **WHEN** se produce un error de conexión o se deniega el acceso por permiso, titularidad o baja
- **THEN** se informa el estado correspondiente sin presentar información protegida por esa consulta

### Requirement: Ver el detalle de un entrenamiento

El historial SHALL ofrecer el detalle de un entrenamiento propio con sus ejercicios, series de cantidad y peso, comentario y acceso a la foto de cada ejercicio cuando exista. Trazabilidad: HU 9 y RN-35.

#### Scenario: Abrir y cerrar el detalle

- **GIVEN** que el Alumno ve un entrenamiento en el listado
- **WHEN** elige Ver detalle
- **THEN** se muestra la espera y luego el detalle del entrenamiento con las series de cada ejercicio y el comentario cuando exista
- **AND** al cerrar se recuperan el listado filtrado y el punto de interacción anterior

#### Scenario: Consultar la foto de un ejercicio

- **GIVEN** que un ejercicio del detalle tiene una foto
- **WHEN** el Alumno elige Ver foto
- **THEN** puede verla dentro de la consulta del entrenamiento

#### Scenario: Detalle no disponible

- **GIVEN** que el Alumno intenta consultar un entrenamiento
- **WHEN** falla la consulta o el backend indica que el entrenamiento está inaccesible o no disponible
- **THEN** se informa el resultado dentro del detalle y se puede volver al listado

### Requirement: Consultar la última carga propia de un ejercicio

La pantalla SHALL ofrecer arriba del historial la búsqueda y selección de un ejercicio para mostrar la fecha y las series propias más recientes. Trazabilidad: HU 10.

#### Scenario: Elegir un ejercicio realizado

- **GIVEN** que el Alumno selecciona un ejercicio del catálogo
- **WHEN** se obtiene la última carga
- **THEN** se muestran la fecha, la cantidad y el peso de cada serie
- **AND** un peso ausente se distingue de un peso de cero

#### Scenario: Ejercicio todavía sin entrenamientos

- **GIVEN** que el Alumno selecciona un ejercicio válido
- **WHEN** no tiene una carga registrada para ese ejercicio
- **THEN** se informa que aún no lo realizó

#### Scenario: Consulta pendiente o fallida

- **GIVEN** que el Alumno cambia de ejercicio
- **WHEN** la consulta está pendiente o falla
- **THEN** se informa la espera o el error correspondiente a esa selección
- **AND** las series del ejercicio anterior no aparecen como parte del ejercicio actual
