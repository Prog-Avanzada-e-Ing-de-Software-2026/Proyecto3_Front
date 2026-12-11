import { describe, expect, it } from 'vitest';
import { getPeriodoSeguimientoInicial } from './PeriodoForm';

describe('HU 11 y HU 13 · Período inicial en Argentina', () => {
  it.each([
    [1, '2026-07-31'],
    [6, '2026-02-28'],
  ] as const)(
    'ajusta meses calendario y conserva el día argentino (%i)',
    (meses, desde) => {
      expect(
        getPeriodoSeguimientoInicial(meses, new Date('2026-09-01T01:30:00Z')),
      ).toEqual({
        fechaDesde: desde,
        fechaHasta: '2026-08-31',
        agruparPor: 'ninguno',
      });
    },
  );
});
