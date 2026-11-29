# Design

## Context

El frontend usa Vite, Tailwind CSS 4, tokens propios en `src/index.css` e imports relativos. La receta habitual de inicialización de shadcn/ui para Vite propone aliases de TypeScript y Vite.

## Goals / Non-Goals

Incorporar dos controles con el código fuente de shadcn/ui y preservar la identidad visual. Las rutas, hooks de datos, servicios y contratos HTTP quedan fuera del alcance.

## Decisions

- Traer solo `Button` e `Input` desde el registro oficial. Consultar el flujo del CLI de shadcn mediante Yarn. Si la generación necesita aliases, resolverla en un entorno temporal o importar las fuentes oficiales y adaptar los imports a rutas relativas en `src/components/ui/`.
- Reutilizar los tokens de carbón, crema y lima existentes. Incorporar únicamente los estilos y dependencias que requieran las dos piezas.
- Mantener la semántica HTML de botón y campo. Las pantallas consumidoras aportan su etiqueta, mensajes de validación y comportamiento.

## Risks / Trade-offs

La adaptación local permite mantener las convenciones y requiere revisar los diffs al incorporar futuras actualizaciones. Verificar el foco visible, el tema y el estado deshabilitado mediante una vista temporal de revisión, además de typecheck, lint y formato.
