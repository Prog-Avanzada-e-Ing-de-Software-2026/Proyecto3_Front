# Design: redesign-home-cards

## Context

See `proposal.md` — Why. `HomeRoute` en `src/App.tsx` obtiene los destinos visibles con `getVisibleDestinations` y los pasa a `HomePage`, que hoy renderiza una lista de `Link` con icono y texto. El catálogo `navigationByRole` sigue siendo la fuente única de destinos, etiquetas e iconos. `src/index.css` define los tokens `surface`, `line`, `cream`, `muted` y `lime-accent`. `Card.tsx` es un contenedor compartido no interactivo y no se modifica.

## Goals / Non-Goals

**Goals:**

- Reescribir la presentación de Inicio sin tocar la navegación ni los permisos.
- Mantener una sola fuente para destinos e iconos y agregar solo el texto que necesita Inicio.
- Resolver el diseño con utilidades de Tailwind y los tokens existentes.

**Non-Goals:**

- Crear un sistema de tarjetas reutilizable fuera de Inicio.
- Modificar `Card`, `Button`, la navbar o el layout.
- Agregar dependencias, CSS global o datos nuevos.

## Decisions

### 1. Descripción como metadato del destino

Se agrega `description?: string` a la interfaz `Destination` de `src/app/routes/navigation.ts` y se completa para cada destino vigente. `HomePage` define un tipo estructural propio con los mismos campos para recibir los datos por props, sin importar `app/routes` desde la feature.

- **Por qué:** evita un mapa paralelo de rutas y descripciones; al agregar un destino, su texto vive junto a su etiqueta e icono.
- **Alternativa descartada:** un mapa de descripciones dentro de `features/inicio/`. Duplica el conjunto de rutas y puede desincronizarse en silencio.
- **Compatibilidad:** `Navbar` y el router ignoran el campo opcional; no cambian sus tipos de uso. `/` no necesita descripción porque `HomeRoute` lo excluye.

### 2. `HomeNavigationCard` presentacional en la feature

Se crea `src/features/inicio/components/HomeNavigationCard.tsx` con un único `Link` que envuelve toda la tarjeta.

- **Por qué:** la tarjeta solo existe en Inicio; promoverla a `components/ui/` sería una abstracción preventiva.
- **Alternativa descartada:** reutilizar `Card` y anidar un `Link`. Introduce un wrapper no interactivo y estilos globales que no aportan.
- **Accesibilidad:** no hay botones ni enlaces anidados. Los iconos y flechas son decorativos (`aria-hidden`); el nombre accesible proviene del título y la descripción visibles.

### 3. Grilla y composición responsive

La lista usa `grid gap-3 sm:grid-cols-2 sm:gap-4`. La tarjeta usa una grilla de tres columnas en móvil (icono, texto, chevron) y dos columnas con dos filas desde `sm` (icono y flecha arriba, texto abajo ocupando ambas columnas).

- **Por qué:** resuelve la tarjeta horizontal compacta y la tarjeta de escritorio con la misma estructura, sin duplicar markup.
- **Altura uniforme:** cada `li` es un ítem de grilla y el `Link` ocupa el alto completo (`h-full`); la altura mínima de escritorio es `11.25rem` (180 px) y puede crecer con el texto.
- **Título largo:** el contenedor de texto usa `min-w-0` y el título no se trunca; el icono y la flecha tienen tamaño fijo, por lo que el texto se ajusta en varias líneas.

### 4. Color de hover sin perder la base `surface`

El hover usa `hover:border-lime-accent` y un fondo con `color-mix` que mezcla 95 % de `surface` con 5 % de `lime-accent`, mediante una utilidad arbitraria de Tailwind.

- **Por qué:** `bg-lime-accent/5` reemplazaría el fondo opaco y dejaría ver el canvas, oscureciendo la tarjeta; la mezcla conserva la base y aplica el tinte verde.
- **Alternativa descartada:** definir un token nuevo en `@theme`. El color es un estado local de Inicio, no un token compartido.
- **Verificación:** se compila con Tailwind y se revisa el contraste real en el navegador.

### 5. Movimiento y foco

El hover eleva 2 px y desplaza la flecha solo bajo `motion-safe`; las transiciones duran 200 ms y se desactivan con `motion-reduce`. El foco conserva el contorno `lime-accent` con separación.

- **Por qué:** cumple el diseño aprobado y la preferencia de movimiento reducido sin animaciones permanentes.
- **Alternativa descartada:** animar siempre la elevación; ignora `prefers-reduced-motion`.

## Rutas, componentes y hooks afectados

- `src/app/routes/navigation.ts`: campo opcional `description` y textos de los destinos.
- `src/features/inicio/components/HomeNavigationCard.tsx`: nuevo componente presentacional.
- `src/features/inicio/pages/HomePage.tsx`: encabezado, grilla y tarjetas.
- `src/App.tsx`: sin cambios funcionales; `HomeRoute` sigue pasando los destinos.
- **Hooks, services, API, permisos y guards:** sin cambios.

## Riesgos / Trade-offs

- **[Fondo hover demasiado oscuro o con clase no generada]** → Se verifica el CSS compilado y el contraste en navegador; si la utilidad arbitraria falla, se reemplaza por una mezcla equivalente con tokens existentes.
- **[Nombre accesible más largo al incluir la descripción]** → Es texto visible y descriptivo; no se agrega `aria-label` que oculte información. Los selectores existentes de navegación apuntan a la navbar, que conserva su etiqueta.
- **[Título largo desborda en 320 px]** → `min-w-0`, texto sin truncado y columnas fijas para icono y flecha; se verifica a 320 y 390 px.
- **[Alturas dispares en escritorio]** → `h-full` y altura mínima uniforme; se verifica en 1024 y 1440 px.
- **[Regresión en pruebas]** → La suite existente solo verifica el estado vacío y la navegación; se ejecuta completa y se adapta un selector únicamente si dependiera del markup anterior.

## Estrategia de pruebas

- Automatizada: `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn build` y `yarn test`.
- Manual: Inicio con los tres roles; 1440, 1024, 390 y 320 px; hover, foco, Tab/Enter y movimiento reducido; comparación de destinos contra el comportamiento anterior.
- No se agregan pruebas automatizadas nuevas por tratarse de una mejora estética.

## Open Questions

Ninguna: el diseño y los textos están aprobados en el documento de alcance.
