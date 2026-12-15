import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { usePerfilAlumno } from '../../alumnos';
import { usePlanById } from '../hooks/usePlanById';
import { usePlanVigente } from '../hooks/usePlanVigente';
import { usePlanes } from '../hooks/usePlanes';
import type { PlanDetalle, PlanListado } from '../types';
import { MiPlanPage } from './MiPlanPage';

vi.mock('../hooks/usePlanes', () => ({
  usePlanes: vi.fn<typeof usePlanes>(),
}));
vi.mock('../hooks/usePlanById', () => ({
  usePlanById: vi.fn<typeof usePlanById>(),
}));
vi.mock('../hooks/usePlanVigente', () => ({
  usePlanVigente: vi.fn<typeof usePlanVigente>(),
}));
vi.mock('../../alumnos', () => ({
  usePerfilAlumno: vi.fn<typeof usePerfilAlumno>(),
}));
vi.mock('../../auth/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 1, permisos: [] }, isLoading: false }),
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
  situacion: 'vigente',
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

function consultaVigente() {
  return {
    data: detalle,
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanVigente>;
}

function consultaPerfil() {
  return {
    data: { id: 2, nombre: 'Lucía Gomez' },
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePerfilAlumno>;
}

beforeEach(() => {
  vi.mocked(usePlanes).mockReturnValue(consultaPlanes([vigente, finalizado]));
  vi.mocked(usePlanById).mockReturnValue(consultaDetalle());
  vi.mocked(usePlanVigente).mockReturnValue(consultaVigente());
  vi.mocked(usePerfilAlumno).mockReturnValue(consultaPerfil());
});

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MiPlanPage />
    </QueryClientProvider>,
  );
}

describe('MiPlanPage', () => {
  it('muestra el plan vigente desde el endpoint y permite abrir el historial', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(usePlanVigente).toHaveBeenCalledWith(2);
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
  });

  it('abre el detalle de un plan del historial y vuelve', async () => {
    const user = userEvent.setup();
    renderPage();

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

  it('no ofrece acciones de edición ni eliminación en el plan vigente del alumno', () => {
    renderPage();

    expect(
      screen.queryByRole('button', { name: 'Modificar' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Eliminar' }),
    ).not.toBeInTheDocument();
  });

  it('informa cuando no hay un plan vigente', () => {
    vi.mocked(usePlanVigente).mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
      error: new ApiError('Sin plan vigente', 404, { kind: 'http' }),
      refetch: vi.fn<() => void>(),
    } as unknown as ReturnType<typeof usePlanVigente>);

    renderPage();

    expect(
      screen.getByRole('heading', { name: 'No hay un plan vigente' }),
    ).toBeInTheDocument();
  });
});
