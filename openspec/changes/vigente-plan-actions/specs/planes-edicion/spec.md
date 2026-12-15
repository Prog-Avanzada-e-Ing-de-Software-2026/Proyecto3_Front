# Especificación delta: Edición de planes

## ADDED Requirements

### Requirement: Ofrecer «Modificar» en la vista de plan vigente

En la vista de plan vigente de la ficha del Profesor, la interfaz SHALL ofrecer la acción «Modificar» cuando el plan no está `finalizado` y la sesión tiene el permiso `plan:editar`. La vista del Alumno MUST seguir siendo de solo lectura (HU 6, RN-12, RN-14, RN-34).

#### Scenario: Vigente con permiso de edición

- **GIVEN** un Profesor con permiso `plan:editar` en la ficha de un alumno con plan vigente
- **WHEN** se muestra la vista de vigente
- **THEN** ve la acción «Modificar».

#### Scenario: Vigente sin permiso de edición

- **GIVEN** una sesión sin el permiso `plan:editar`
- **WHEN** se muestra la vista de vigente de la ficha
- **THEN** la acción «Modificar» no aparece.

#### Scenario: Alumno en su propio plan vigente

- **GIVEN** un Alumno consultando su plan vigente
- **WHEN** se muestra la vista de vigente
- **THEN** la acción «Modificar» no aparece.

### Requirement: Volver a la vista de vigente al editar desde ella

Al elegir «Modificar» en la vista de vigente, la interfaz SHALL abrir el constructor precargado. Al cancelar SHALL volver a la vista de vigente sin guardar; al guardar SHALL volver a esa misma vista con el mensaje «Plan modificado correctamente» y los datos actualizados (HU 6, RN-34).

#### Scenario: Modificar y guardar desde la vista de vigente

- **GIVEN** el constructor abierto desde la vista de vigente
- **WHEN** el Profesor edita el plan y guarda
- **THEN** vuelve a la vista de vigente con «Plan modificado correctamente» y el plan actualizado.

#### Scenario: Cancelar la modificación desde la vista de vigente

- **GIVEN** el constructor abierto desde la vista de vigente
- **WHEN** el Profesor cancela sin guardar
- **THEN** vuelve a la vista de vigente sin cambios en el plan.
