import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import { MisAlumnosPage } from './MisAlumnosPage';

beforeAll(mockNativeDialog);

vi.mock('../hooks/useAlumnosAsignados', () => ({
  useAlumnosAsignados: vi.fn<typeof useAlumnosAsignados>(),
}));
vi.mock('../components/AlumnoFicha', () => ({
  AlumnoFicha: ({
    alumno,
    onPlanRegistrado,
  }: {
    alumno: { nombre: string };
    onPlanRegistrado?: (plan: {
      numeroPlan: number;
      alumno: { id: number; nombre: string };
    }) => void;
  }) => (
    <div>
      <h1>Ficha de {alumno.nombre}</h1>
      <button
        type="button"
        onClick={() =>
          onPlanRegistrado?.({
            numeroPlan: 7,
            alumno: { id: 2, nombre: alumno.nombre },
          })
        }
      >
        Simular alta
      </button>
    </div>
  ),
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

describe('MisAlumnosPage', () => {
  it('al registrar un plan vuelve al listado y muestra el mensaje de éxito', async () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: {
          items: [
            { id: 2, nombre: 'Sofía Pérez', observaciones: null, activo: true },
          ],
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      }),
    );
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole('button', { name: 'Ver ficha' }));
    expect(
      screen.getByRole('heading', { name: 'Ficha de Sofía Pérez' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Simular alta' }));

    expect(
      screen.getByRole('heading', { name: 'Mis alumnos' }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Se registró el plan N.º 7 para Sofía Pérez.'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ver ficha' }));
    expect(
      screen.queryByText('Se registró el plan N.º 7 para Sofía Pérez.'),
    ).not.toBeInTheDocument();
  });

  it('muestra el estado de carga', () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({ isLoading: true }),
    );

    renderizar();

    expect(screen.getByText('Buscando alumnos…')).toBeInTheDocument();
  });

  it('lista los alumnos con las acciones de planes y seguimiento', () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: {
          items: [
            { id: 2, nombre: 'Sofía Pérez', observaciones: null, activo: true },
            {
              id: 3,
              nombre: 'Martín Gómez',
              observaciones: null,
              activo: true,
            },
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
    expect(screen.getAllByText('Activo')).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Ver ficha' })).toHaveLength(
      2,
    );
    expect(
      screen.queryByRole('button', { name: /Ver observación/ }),
    ).not.toBeInTheDocument();
  });

  it('muestra los inactivos y envía el filtro al activarlo', async () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: {
          items: [
            {
              id: 2,
              nombre: 'Sofía Pérez',
              observaciones: null,
              activo: false,
            },
          ],
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      }),
    );
    const user = userEvent.setup();

    renderizar();

    expect(screen.getByText('Inactivo')).toBeInTheDocument();
    expect(screen.queryByText('Activo')).not.toBeInTheDocument();
    const filtro = screen.getByRole('checkbox', {
      name: 'Mostrar inactivos',
    });
    expect(filtro).not.toBeChecked();

    await user.click(filtro);
    expect(vi.mocked(useAlumnosAsignados).mock.lastCall?.[0]).toMatchObject({
      incluirInactivos: true,
    });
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
          items: [
            { id: 2, nombre: 'Sofía Pérez', observaciones: null, activo: true },
          ],
          page: 1,
          limit: 10,
          totalPages: 2,
        },
      }),
    );
    const user = userEvent.setup();

    renderizar();

    await user.click(screen.getByLabelText('Mostrar inactivos'));
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.type(screen.getByLabelText('Buscar por nombre'), ' so ');
    expect(vi.mocked(useAlumnosAsignados).mock.lastCall?.[0]).toMatchObject({
      nombre: '',
      page: 2,
    });
    await user.keyboard('{Enter}');
    expect(vi.mocked(useAlumnosAsignados).mock.lastCall?.[0]).toMatchObject({
      nombre: 'so',
      page: 1,
      incluirInactivos: true,
    });
  });

  it('muestra Ver observación solo para alumnos con observaciones y la abre en el diálogo', async () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: {
          items: [
            {
              id: 2,
              nombre: 'Sofía Pérez',
              observaciones: 'Lesión de rodilla',
              activo: true,
            },
            {
              id: 3,
              nombre: 'Martín Gómez',
              observaciones: null,
              activo: true,
            },
          ],
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      }),
    );
    const user = userEvent.setup();

    renderizar();

    expect(screen.queryByText('Lesión de rodilla')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: 'Ver observación de Martín Gómez',
      }),
    ).not.toBeInTheDocument();
    const boton = screen.getByRole('button', {
      name: 'Ver observación de Sofía Pérez',
    });
    expect(boton).toHaveTextContent('Ver observación');

    await user.click(boton);

    const dialogo = screen.getByRole('dialog', {
      name: 'Observaciones de Sofía Pérez',
    });
    expect(dialogo).toHaveTextContent('Lesión de rodilla');
  });
});
