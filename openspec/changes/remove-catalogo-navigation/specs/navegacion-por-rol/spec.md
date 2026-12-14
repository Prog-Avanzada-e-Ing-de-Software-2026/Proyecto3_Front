# Spec Delta

## Purpose

Define los destinos de navegación disponibles para cada rol y el comportamiento del acceso directo a rutas que no pertenecen al menú del rol.

## ADDED Requirements

### Requirement: Catálogo no disponible para Administrador

La interfaz SHALL NOT presentar el destino **Catálogo** en la navegación de Administrador ni en los accesos de Inicio mientras esas secciones no estén implementadas. El acceso directo a `/catalogo` MUST redirigir a Inicio.

#### Scenario: Menú de Administrador sin Catálogo

- **GIVEN** una sesión confirmada con rol Administrador
- **WHEN** el usuario recorre la navegación principal y los accesos de Inicio
- **THEN** no encuentra un enlace llamado «Catálogo»
- **AND** conserva los destinos Alumnos y Profesores con su orden y visibilidad actuales

#### Scenario: Acceso directo a la ruta retirada

- **GIVEN** una sesión confirmada con rol Administrador
- **WHEN** el usuario abre directamente `/catalogo`
- **THEN** la aplicación lo redirige a Inicio
- **AND** no muestra una pantalla de sección pendiente para Catálogo

### Requirement: Destinos restantes sin cambios

La eliminación de Catálogo SHALL NOT alterar la disponibilidad, el orden ni el contenido de los demás destinos de Alumno, Profesor y Administrador.

#### Scenario: Navegación de Alumno y Profesor

- **GIVEN** una sesión de Alumno o de Profesor
- **WHEN** el usuario recorre la navegación
- **THEN** ve exactamente los mismos destinos que antes del cambio
- **AND** el acceso directo a sus rutas sigue funcionando

#### Scenario: Rutas no registradas

- **WHEN** un usuario autenticado abre una ruta que no está en el catálogo de su rol
- **THEN** la aplicación lo redirige a Inicio
- **AND** no se expone contenido de la ruta retirada
