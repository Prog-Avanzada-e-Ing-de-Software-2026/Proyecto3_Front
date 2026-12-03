import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCan } from '../../auth/hooks/useCan';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import { MisAlumnosPage } from './MisAlumnosPage';

vi.mock('../hooks/useAlumnosAsignados', () => ({
  useAlumnosAsignados: vi.fn<typeof useAlumnosAsignados>(),
}));
vi.mock('../../auth/hooks/useCan', () => ({
  useCan: vi.fn<typeof useCan>(),
}));

function consulta(overrides: Record<string, unknown> = {}) {
  return {
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
    ...overrides,
  } as unknown as ReturnType<typeof useAlumnosAsignados>;
}

function renderizar() {
  return render(
    <MemoryRouter>
      <MisAlumnosPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(useCan).mockReturnValue(true);
});

describe('MisAlumnosPage', () => {
  it('muestra el estado de carga', () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({ isLoading: true }),
    );

    renderizar();

    expect(screen.getByText('Buscando alumnos…')).toBeInTheDocument();
  });

  it('lista los alumnos con la acción de crear plan', () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: {
          items: [
            { id: 2, nombre: 'Sofía Pérez' },
            { id: 3, nombre: 'Martín Gómez' },
          ],
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      }),
    );

    renderizar();

    expect(screen.getByText('Sofía Pérez')).toBeInTheDocument();
    expect(screen.getByText('Martín Gómez')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Crear plan' })).toHaveLength(2);
    expect(
      screen.getAllByRole('link', { name: 'Crear plan' })[0],
    ).toHaveAttribute('href', '/planes/nuevo/2');
    expect(screen.getAllByRole('link', { name: 'Ver historial' })).toHaveLength(
      2,
    );
    expect(
      screen.getAllByRole('link', { name: 'Ver historial' })[0],
    ).toHaveAttribute('href', '/historial/2');
  });

  it('oculta la acción de crear plan sin el permiso', () => {
    vi.mocked(useCan).mockReturnValue(false);
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: {
          items: [{ id: 2, nombre: 'Sofía Pérez' }],
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      }),
    );

    renderizar();

    expect(
      screen.queryByRole('link', { name: 'Crear plan' }),
    ).not.toBeInTheDocument();
  });

  it('muestra el vacío con la búsqueda aplicada', () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: { items: [], page: 1, limit: 10, totalPages: 0 },
      }),
    );

    renderizar();

    expect(
      screen.getByRole('heading', { name: 'Sin alumnos' }),
    ).toBeInTheDocument();
  });

  it('muestra el error y permite reintentar', async () => {
    const refetch = vi.fn<() => void>();
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        isError: true,
        error: new Error('Sin conexión'),
        refetch,
      }),
    );
    const user = userEvent.setup();

    renderizar();

    expect(
      screen.getByText('No se pudieron cargar los alumnos'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('pagina y reinicia la página al buscar', async () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: {
          items: [{ id: 2, nombre: 'Sofía Pérez' }],
          page: 1,
          limit: 10,
          totalPages: 2,
        },
      }),
    );
    const user = userEvent.setup();

    renderizar();

    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(vi.mocked(useAlumnosAsignados).mock.lastCall?.[0]).toMatchObject({
      page: 2,
    });

    await user.type(screen.getByLabelText('Buscar por nombre'), 'so');
    expect(vi.mocked(useAlumnosAsignados).mock.lastCall?.[0]).toMatchObject({
      nombre: 'so',
      page: 1,
    });
  });
});
