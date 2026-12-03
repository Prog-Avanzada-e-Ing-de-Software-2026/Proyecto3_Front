import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCan } from '../../auth/hooks/useCan';
import { usePlanes } from '../hooks/usePlanes';
import type { PlanListado } from '../types';
import { PlanesPage } from './PlanesPage';

vi.mock('../hooks/usePlanes', () => ({
  usePlanes: vi.fn<typeof usePlanes>(),
}));
vi.mock('../../auth/hooks/useCan', () => ({
  useCan: vi.fn<typeof useCan>(),
}));

const plan: PlanListado = {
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

function consulta(overrides: Record<string, unknown> = {}) {
  return {
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
    ...overrides,
  } as unknown as ReturnType<typeof usePlanes>;
}

function renderizar() {
  return render(
    <MemoryRouter>
      <PlanesPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(useCan).mockReturnValue(true);
  vi.mocked(usePlanes).mockReturnValue(consulta());
});

describe('PlanesPage', () => {
  it('muestra el estado de carga', () => {
    vi.mocked(usePlanes).mockReturnValue(consulta({ isLoading: true }));

    renderizar();

    expect(screen.getByText('Cargando planes…')).toBeInTheDocument();
  });

  it('lista los planes con los filtros del wireframe', () => {
    vi.mocked(usePlanes).mockReturnValue(
      consulta({
        data: { items: [plan], page: 1, limit: 10, totalPages: 1 },
      }),
    );

    renderizar();

    expect(
      screen.getByRole('heading', { name: 'Planes de entrenamiento' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Crear plan' })).toHaveAttribute(
      'href',
      '/mis-alumnos',
    );
    expect(screen.getByRole('button', { name: 'Todos' })).toBeEnabled();
    expect(
      screen.getByRole('button', { name: 'Personalizados' }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Copias' })).toBeDisabled();
  });

  it('muestra el vacío con la acción de crear', () => {
    vi.mocked(usePlanes).mockReturnValue(
      consulta({ data: { items: [], page: 1, limit: 10, totalPages: 0 } }),
    );

    renderizar();

    expect(
      screen.getByRole('heading', { name: 'Sin planes' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Crear plan' })).toHaveLength(2);
  });

  it('muestra el error y permite reintentar', async () => {
    const refetch = vi.fn<() => void>();
    vi.mocked(usePlanes).mockReturnValue(
      consulta({ isError: true, error: new Error('Sin conexión'), refetch }),
    );
    const user = userEvent.setup();

    renderizar();

    expect(
      screen.getByText('No se pudieron cargar los planes'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('permite llegar a «Crear plan» por teclado', async () => {
    vi.mocked(usePlanes).mockReturnValue(
      consulta({
        data: { items: [plan], page: 1, limit: 10, totalPages: 1 },
      }),
    );
    const user = userEvent.setup();

    renderizar();
    await user.tab();

    expect(screen.getByRole('link', { name: 'Crear plan' })).toHaveFocus();
  });

  it('pagina el listado', async () => {
    vi.mocked(usePlanes).mockReturnValue(
      consulta({
        data: { items: [plan], page: 1, limit: 10, totalPages: 2 },
      }),
    );
    const user = userEvent.setup();

    renderizar();

    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(vi.mocked(usePlanes).mock.lastCall?.[0]).toMatchObject({ page: 2 });
  });
});
