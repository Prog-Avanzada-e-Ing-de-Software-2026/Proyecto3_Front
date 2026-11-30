# Design

## Context

El frontend usa Vite, Tailwind CSS 4, tokens propios en `src/index.css` e imports relativos. La receta habitual de inicialización de shadcn/ui para Vite propone aliases de TypeScript y Vite.

## Goals / Non-Goals

Incorporar dos controles con el código fuente de shadcn/ui y preservar la identidad visual. Las rutas, hooks de datos, servicios y contratos HTTP quedan fuera del alcance.

## Decisions

- Traer solo `Button` e `Input` desde el registro oficial. Consultar el flujo del CLI de shadcn mediante Yarn. Si la generación necesita aliases, resolverla en un entorno temporal o importar las fuentes oficiales y adaptar los imports a rutas relativas en `src/components/ui/`.
- Reutilizar los tokens de carbón, crema y lima existentes. Incorporar únicamente los estilos y dependencias que requieran las dos piezas.
- Mantener la semántica HTML de botón y campo. Las pantallas consumidoras aportan su etiqueta, mensajes de validación y comportamiento.
- Reservar la prop `disabled` de `Button` para el botón nativo. Con `asChild`, el elemento hijo define su semántica y su estado. Bloquear la combinación en TypeScript evita que un enlace parezca deshabilitado sin dejar de navegar. Se descarta simular enlaces deshabilitados dentro de `Button` porque ningún consumidor actual lo necesita.

## Risks / Trade-offs

La adaptación local permite mantener las convenciones y requiere revisar los diffs al incorporar futuras actualizaciones. Verificar el foco visible, el tema y el estado deshabilitado mediante una vista temporal de revisión, además de typecheck, lint y formato.

La corrección de revisión se comprueba con `Button.test.tsx` y el typecheck. El botón nativo deshabilitado queda fuera del recorrido de Tab y no activa la acción con clic. Un enlace habilitado compuesto con `asChild` conserva su navegación por teclado.
