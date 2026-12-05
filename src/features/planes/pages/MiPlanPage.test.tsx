import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePlanById } from '../hooks/usePlanById';
import { usePlanes } from '../hooks/usePlanes';
import type { PlanDetalle, PlanListado } from '../types';
import { MiPlanPage } from './MiPlanPage';

vi.mock('../hooks/usePlanes', () => ({
  usePlanes: vi.fn<typeof usePlanes>(),
}));
vi.mock('../hooks/usePlanById', () => ({
  usePlanById: vi.fn<typeof usePlanById>(),
}));

const vigente: PlanListado = {
  id: 9,
  numeroPlan: 3,
  objetivo: { id: 1, nombre: 'Fuerza' },
  alumno: { id: 2, nombre: 'Lucía Gomez' },
  profesor: { id: 10, nombre: 'Lucía Ríos' },
  fechaDesde: '2026-10-15',
  fechaHasta: '2026-11-12',
  cantidadSemanas: 4,
  cantidadDias: 3,
  situacion: 'vigente',
};

const finalizado: PlanListado = {
  ...vigente,
  id: 2,
  numeroPlan: 2,
  fechaDesde: '2026-08-17',
  fechaHasta: '2026-09-13',
  situacion: 'finalizado',
};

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
  movilidad: [],
  core: [],
  dias: [],
  prescripcionesSemanales: [],
};

function consultaPlanes(items: PlanListado[]) {
  return {
    data: { items, page: 1, limit: 10, totalPages: 1 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanes>;
}

function consultaDetalle() {
  return {
    data: detalle,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanById>;
}

beforeEach(() => {
  vi.mocked(usePlanes).mockReturnValue(consultaPlanes([vigente, finalizado]));
  vi.mocked(usePlanById).mockReturnValue(consultaDetalle());
});

describe('MiPlanPage', () => {
  it('muestra el plan vigente y permite abrir el historial de planes', async () => {
    const user = userEvent.setup();
    render(<MiPlanPage />);

    expect(
      screen.getByRole('heading', { name: 'Mi plan' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Registrado:/)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Historial de planes' }));

    expect(
      screen.getByRole('heading', { name: 'Historial de planes' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Plan #2 · Fuerza' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Registrar plan' }),
    ).not.toBeInTheDocument();
  });

  it('abre el detalle de un plan del historial y vuelve', async () => {
    const user = userEvent.setup();
    render(<MiPlanPage />);

    await user.click(screen.getByRole('tab', { name: 'Historial de planes' }));
    await user.click(screen.getAllByRole('button', { name: 'Ver plan' })[1]!);
    expect(
      screen.getByRole('button', { name: 'Volver al historial' }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Volver al historial' }),
    );
    expect(
      screen.getByRole('heading', { name: 'Historial de planes' }),
    ).toBeInTheDocument();
  });

  it('informa cuando no hay un plan vigente', () => {
    vi.mocked(usePlanes).mockReturnValue(consultaPlanes([finalizado]));
    render(<MiPlanPage />);

    expect(
      screen.getByRole('heading', { name: 'No hay un plan vigente' }),
    ).toBeInTheDocument();
  });
});
