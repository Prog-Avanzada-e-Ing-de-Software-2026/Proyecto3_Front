import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getPeriodoSeguimientoInicial, PeriodoForm } from './PeriodoForm';
import type { PeriodoSeguimiento } from '../types';

const periodo: PeriodoSeguimiento = {
  fechaDesde: '2026-07-31',
  fechaHasta: '2026-08-31',
  agruparPor: 'ninguno',
};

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

describe('HU 11 y HU 13 · Formulario de período', () => {
  it('aplica el rango válido solo al enviar el formulario', async () => {
    const onChange = vi.fn<(periodo: PeriodoSeguimiento) => void>();
    render(<PeriodoForm periodo={periodo} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '01/08/2026' },
    });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith({
        ...periodo,
        fechaDesde: '2026-08-01',
      }),
    );
  });

  it('muestra el error de rango invertido y no lo aplica', async () => {
    const onChange = vi.fn<(periodo: PeriodoSeguimiento) => void>();
    render(<PeriodoForm periodo={periodo} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '31/08/2026' },
    });
    fireEvent.change(screen.getByLabelText('Hasta'), {
      target: { value: '01/08/2026' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(await screen.findByText(/posterior/i)).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
