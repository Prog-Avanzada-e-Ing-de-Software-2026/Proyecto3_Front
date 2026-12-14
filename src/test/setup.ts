import '@testing-library/jest-dom/vitest';

// jsdom no implementa las capturas de puntero que Radix usa en sus controles.
// El shim permite probar Select y DropdownMenu sin cambiar los componentes.
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.setPointerCapture ??= () => undefined;
Element.prototype.releasePointerCapture ??= () => undefined;
window.HTMLElement.prototype.scrollIntoView ??= () => undefined;
