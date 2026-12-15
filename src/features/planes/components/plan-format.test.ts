import { describe, expect, it } from 'vitest';
import { calcularFechaHasta } from './plan-format';

describe('calcularFechaHasta', () => {
  it('calcula un rango inclusivo de cuatro semanas', () => {
    expect(calcularFechaHasta('2026-01-05', 4)).toBe('2026-02-01');
  });

  it('cruza el fin de año', () => {
    expect(calcularFechaHasta('2025-12-29', 4)).toBe('2026-01-25');
  });

  it('devuelve null con una fecha inválida o duración no positiva', () => {
    expect(calcularFechaHasta('', 4)).toBeNull();
    expect(calcularFechaHasta('2026-1-5', 4)).toBeNull();
    expect(calcularFechaHasta('2026-01-05', 0)).toBeNull();
  });
});
