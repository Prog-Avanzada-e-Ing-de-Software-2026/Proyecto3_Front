# Spec Delta

## ADDED Requirements

### Requirement: Presentación consistente de acciones y campos

Los botones y campos de texto compartidos SHALL conservar el tema visual de HercFit y mostrar el foco al navegar por teclado.

#### Scenario: Navegación por teclado

- **GIVEN** una interfaz que usa los controles compartidos
- **WHEN** la persona llega al botón o al campo mediante el teclado
- **THEN** el control enfocado se distingue visualmente

#### Scenario: Acción deshabilitada

- **GIVEN** una acción presentada como deshabilitada
- **WHEN** la persona intenta activarla
- **THEN** la acción queda indisponible y su estado se distingue visualmente
