import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Evolucion } from '../types';
import { MejoresSeriesTable } from './MejoresSeriesTable';

const serie = { fecha: '2027-01-01T15:00:00Z', cantidad: 8, peso: 60 };
const serieAgrupada = {
  ...serie,
  intervalo: { desde: '2026-12-30', hasta: '2027-01-02' },
};
const props = { titulo: 'Mejores series', unidad: 'repeticiones' };

describe('HU 13 · Fecha e intervalo de la mejor serie', () => {
  it.each([
    {
      agruparPor: 'semana',
      mejoresSeries: [serieAgrupada],
      rotulo: 'Semana · 30/12/2026 al 02/01/2027',
    },
    {
      agruparPor: 'mes',
      mejoresSeries: [
        { ...serie, intervalo: { desde: '2027-01-01', hasta: '2027-01-05' } },
      ],
      rotulo: 'Mes · 01/01/2027 al 05/01/2027',
    },
  ] as const)(
    'muestra la fecha y el intervalo al agrupar por $agruparPor',
    ({ agruparPor, mejoresSeries, rotulo }) => {
      render(
        <MejoresSeriesTable
          {...props}
          mejoresSeries={[...mejoresSeries]}
          agruparPor={agruparPor}
        />,
      );
      const fecha = within(screen.getByRole('cell', { name: /1 ene 2027/ }));
      expect(fecha.getByText('1 ene 2027')).toBeVisible();
      expect(fecha.getByText(rotulo)).toBeVisible();
      expect(
        screen.getByRole('cell', { name: '8 repeticiones' }),
      ).toBeVisible();
      expect(screen.getByRole('cell', { name: '60 kg' })).toBeVisible();
    },
  );

  it.each([
    { agruparPor: 'ninguno', mejoresSeries: [serieAgrupada] },
    { agruparPor: 'semana', mejoresSeries: [serie] },
    { agruparPor: undefined, mejoresSeries: [serieAgrupada] },
  ] satisfies {
    agruparPor?: 'ninguno' | 'semana';
    mejoresSeries: Evolucion['series'];
  }[])(
    'muestra solo la fecha cuando corresponde ($agruparPor)',
    ({ agruparPor, mejoresSeries }) => {
      render(
        <MejoresSeriesTable
          {...props}
          mejoresSeries={mejoresSeries}
          agruparPor={agruparPor}
        />,
      );
      expect(screen.getByRole('cell', { name: /^1 ene 2027$/ })).toBeVisible();
    },
  );
});
