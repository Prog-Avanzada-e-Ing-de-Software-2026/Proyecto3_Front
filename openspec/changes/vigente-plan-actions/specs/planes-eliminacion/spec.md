# Especificación delta: Eliminación de planes

## ADDED Requirements

### Requirement: Eliminar el plan vigente desde la vista de vigente

En la vista de plan vigente de la ficha del Profesor, la interfaz SHALL ofrecer la acción «Eliminar» con confirmación, con el mismo comportamiento y mensajes que en el detalle del plan. Al confirmar y tener éxito SHALL mostrar «El plan fue eliminado correctamente» y actualizar la vista y el historial. La vista del Alumno MUST seguir siendo de solo lectura (HU 7, RN-15).

#### Scenario: Eliminar desde la vista de vigente

- **GIVEN** un Profesor en la ficha de un alumno con plan vigente sin entrenamientos
- **WHEN** elige «Eliminar», confirma y el backend responde éxito
- **THEN** se llama a `DELETE /api/planes/:planId`, desaparece el plan vigente y se muestra «El plan fue eliminado correctamente».

#### Scenario: Cancelar la eliminación

- **GIVEN** el diálogo de confirmación abierto desde la vista de vigente
- **WHEN** el Profesor cancela
- **THEN** no se llama a la API y el plan vigente permanece.

#### Scenario: Plan vigente con entrenamientos

- **GIVEN** que la API responde `409 PLAN_CON_ENTRENAMIENTOS`
- **WHEN** el Profesor confirma la eliminación desde la vista de vigente
- **THEN** se muestra «No se pudo eliminar. El plan tiene entrenamientos asociados.» y el plan permanece.

#### Scenario: Alumno en su propio plan vigente

- **GIVEN** un Alumno consultando su plan vigente
- **WHEN** se muestra la vista de vigente
- **THEN** la acción «Eliminar» no aparece.
