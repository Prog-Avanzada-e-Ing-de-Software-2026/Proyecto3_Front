# Tasks

## 1. Solicitud de enlace

- [x] 1.1 Implementar «Solicitar un enlace sin revelar la cuenta»: agregar la ruta pública y el enlace en el ingreso, el formulario y la mutación. Verificar la navegación, el POST exacto, el mismo mensaje neutral para ambos correos, la validación local/remota, el envío pendiente y el reintento manual.

## 2. Confirmación y protección del enlace

- [x] 2.1 Implementar «Abrir el enlace sin consumirlo ni exponer su token»: probar acceso directo sin sesión, reemplazo de URL sin llamada de confirmación, y explicación con enlace alternativo ante token ausente o recarga. Verificar la política de referencia en desarrollo y en el build servido.
- [x] 2.2 Implementar «Definir una contraseña nueva sin iniciar sesión»: probar validaciones, cuerpo exacto sin recortar la contraseña, bloqueo mientras se espera, éxito con 204 sin sesión, enlace no utilizable, validación del backend y resultado ambiguo sin reenvío automático.
- [x] 2.3 Mostrar u ocultar cada contraseña con un control propio: verificar alternancia independiente, nombre accesible que anuncia la acción inversa, asociación con su campo, foco por teclado, valor conservado y que el control no tape el contorno del campo en reposo, hover y foco.

## 3. Integración

- [x] 3.1 Verificar los tres requisitos en móvil y escritorio, incluido teclado, y ejecutar `yarn typecheck`, `yarn lint`, `yarn test` y `yarn format:check`.
- [ ] 3.2 Verificar solicitud y confirmación con el backend local y una cuenta descartable: aceptación neutral, apertura sin consumo, restauración, rechazo del enlace usado e ingreso manual con la contraseña nueva y no con la anterior (HU 15). En navegador, comprobar que el control de visibilidad de cada campo no altera el contorno del campo en reposo, hover ni foco, en móvil y escritorio.
