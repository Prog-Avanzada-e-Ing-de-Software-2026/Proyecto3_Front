import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { usePlanById } from '../hooks/usePlanById';
import type { PlanDetalle } from '../types';
import { PlanDetallePage } from './PlanDetallePage';

vi.mock('../hooks/usePlanById', () => ({
  usePlanById: vi.fn<typeof usePlanById>(),
}));

const detalle: PlanDetalle = {
  id: 9,
  numeroPlan: 3,
  fechaDesde: '2026-10-15',
  fechaHasta: '2026-11-12',
  fechaRegistro: '2026-10-15T10:00:00.000Z',
  comentario: 'Plan base',
  alumno: { id: 2, nombre: 'Lucía Gomez' },
  profesorId: 10,
  objetivo: { id: 1, nombre: 'Fuerza' },
  movilidad: [
    { ejercicioId: 1, nombre: 'Movilidad de cadera', orden: 1, foto: null },
  ],
  core: [{ ejercicioId: 2, nombre: 'Plancha', orden: 1, foto: null }],
  dias: [
    {
      orden: 1,
      ejercicios: [
        { ejercicioId: 3, nombre: 'Press de banca', orden: 1, foto: null },
      ],
    },
  ],
  prescripcionesSemanales: [
    {
      nroSemana: 1,
      series: 4,
      cantidadObjetivo: 8,
      rir: 2,
      segundosDeDescanso: 90,
    },
  ],
};

function consulta(overrides: Record<string, unknown> = {}) {
  return {
    data: detalle,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
    ...overrides,
  } as unknown as ReturnType<typeof usePlanById>;
}

function renderizar(path = '/planes/9') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/planes/:planId" element={<PlanDetallePage />} />
        <Route path="/planes" element={<h1>Planes</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(usePlanById).mockReturnValue(consulta());
});

describe('PlanDetallePage', () => {
  it('muestra la estructura del plan', () => {
    renderizar();

    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Lucía Gomez')).toBeInTheDocument();
    expect(screen.getByText('15 oct – 12 nov')).toBeInTheDocument();
    expect(screen.getByText(/Registrado:/)).toBeInTheDocument();
    expect(screen.getByText(/15 oct 2026/)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Movilidad' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Movilidad de cadera')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Día 1' })).toBeInTheDocument();
    expect(screen.getByText('Press de banca')).toBeInTheDocument();
    expect(screen.getByText('Sem 1')).toBeInTheDocument();
  });

  it('permite volver al listado por teclado', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.tab();

    expect(screen.getByRole('link', { name: 'Volver' })).toHaveFocus();
  });

  it('muestra el estado de carga', () => {
    vi.mocked(usePlanById).mockReturnValue(
      consulta({ isLoading: true, data: undefined }),
    );

    renderizar();

    expect(screen.getByText('Cargando plan…')).toBeInTheDocument();
  });

  it('informa un plan no disponible', () => {
    vi.mocked(usePlanById).mockReturnValue(
      consulta({
        data: undefined,
        isError: true,
        error: new ApiError('No encontrado', 404, { kind: 'http' }),
      }),
    );

    renderizar();

    expect(
      screen.getByRole('heading', { name: 'Plan no disponible' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver' })).toBeInTheDocument();
  });

  it('informa un identificador inválido', () => {
    renderizar('/planes/abc');

    expect(
      screen.getByRole('heading', { name: 'Plan no disponible' }),
    ).toBeInTheDocument();
  });
});
