import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCan } from '../../auth/hooks/useCan';
import { useAlumnosAsignados } from '../hooks/useAlumnosAsignados';
import { PlanBuilderPage } from './PlanBuilderPage';

vi.mock('../components/PlanBuilderForm', () => ({
  PlanBuilderForm: ({
    alumno,
    copiaPlanId,
  }: {
    alumno: { nombre: string };
    alumnos?: readonly { id: number; nombre: string }[];
    copiaPlanId?: number;
  }) => (
    <>
      <p>Constructor de {alumno.nombre}</p>
      <span>copia {copiaPlanId ?? 'sin'}</span>
    </>
  ),
}));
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
    refetch: vi.fn<() => void>(),
    ...overrides,
  } as unknown as ReturnType<typeof useAlumnosAsignados>;
}

function renderizar(entrada: {
  path: string;
  state?: { alumno?: { id: number; nombre: string }; copiaPlanId?: number };
}) {
  return render(
    <MemoryRouter
      initialEntries={[{ pathname: entrada.path, state: entrada.state }]}
    >
      <Routes>
        <Route path="/planes/nuevo/:alumnoId" element={<PlanBuilderPage />} />
        <Route path="/mis-alumnos" element={<h1>Mis alumnos</h1>} />
        <Route path="/" element={<h1>Inicio</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(useCan).mockReturnValue(true);
  vi.mocked(useAlumnosAsignados).mockReturnValue(consulta());
});

describe('PlanBuilderPage', () => {
  it('abre el constructor con el alumno que llega desde el listado', () => {
    renderizar({
      path: '/planes/nuevo/2',
      state: { alumno: { id: 2, nombre: 'Sofía Pérez' } },
    });

    expect(screen.getByText('Constructor de Sofía Pérez')).toBeInTheDocument();
  });

  it('propaga el plan de origen al constructor', () => {
    renderizar({
      path: '/planes/nuevo/2',
      state: { alumno: { id: 2, nombre: 'Sofía Pérez' }, copiaPlanId: 9 },
    });

    expect(screen.getByText('copia 9')).toBeInTheDocument();
  });

  it('resuelve el alumno desde la lista en un acceso directo', () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: {
          items: [{ id: 2, nombre: 'Sofía Pérez' }],
          page: 1,
          limit: 100,
          totalPages: 1,
        },
      }),
    );

    renderizar({ path: '/planes/nuevo/2' });

    expect(screen.getByText('Constructor de Sofía Pérez')).toBeInTheDocument();
  });

  it('informa cuando el alumno no está asignado', () => {
    vi.mocked(useAlumnosAsignados).mockReturnValue(
      consulta({
        data: {
          items: [{ id: 3, nombre: 'Otro' }],
          page: 1,
          limit: 100,
          totalPages: 1,
        },
      }),
    );

    renderizar({ path: '/planes/nuevo/2' });

    expect(
      screen.getByRole('heading', { name: 'Alumno no disponible' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Volver a mis alumnos' }),
    ).toBeInTheDocument();
  });

  it('niega el constructor sin plan:crear', () => {
    vi.mocked(useCan).mockReturnValue(false);

    renderizar({ path: '/planes/nuevo/2' });

    expect(
      screen.getByRole('heading', { name: 'Acceso no disponible' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Constructor de Sofía Pérez'),
    ).not.toBeInTheDocument();
  });

  it('informa un identificador inválido', () => {
    renderizar({ path: '/planes/nuevo/abc' });

    expect(
      screen.getByRole('heading', { name: 'Alumno no disponible' }),
    ).toBeInTheDocument();
  });
});
