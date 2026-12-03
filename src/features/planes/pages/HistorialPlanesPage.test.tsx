import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { usePlanes } from '../hooks/usePlanes';
import type { PlanListado } from '../types';
import { HistorialPlanesPage } from './HistorialPlanesPage';

vi.mock('../hooks/usePlanes', () => ({ usePlanes: vi.fn<typeof usePlanes>() }));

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
    data: { items: [plan], page: 1, limit: 10, totalPages: 1 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
    ...overrides,
  } as unknown as ReturnType<typeof usePlanes>;
}

function renderizar(path = '/historial/2', state?: unknown) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: path, state }]}>
      <Routes>
        <Route path="/historial" element={<HistorialPlanesPage />} />
        <Route path="/historial/:alumnoId" element={<HistorialPlanesPage />} />
        <Route path="/mis-alumnos" element={<h1>Mis alumnos</h1>} />
        <Route path="/" element={<h1>Inicio</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(usePlanes).mockReturnValue(consulta());
});

describe('HistorialPlanesPage', () => {
  it('muestra el historial del alumno con su nombre', () => {
    renderizar('/historial/2', {
      alumno: { id: 2, nombre: 'Lucía Gomez' },
    });

    expect(
      screen.getByRole('heading', { name: 'Historial de Lucía Gomez' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Vigente')).toBeInTheDocument();
    expect(screen.getByText('Lucía Ríos')).toBeInTheDocument();
    expect(vi.mocked(usePlanes).mock.lastCall?.[0]).toMatchObject({
      alumnoId: 2,
    });
  });

  it('muestra «Mi historial» para el alumno', () => {
    renderizar('/historial');

    expect(
      screen.getByRole('heading', { name: 'Mi historial' }),
    ).toBeInTheDocument();
    expect(vi.mocked(usePlanes).mock.lastCall?.[0]).toMatchObject({
      alumnoId: undefined,
    });
  });

  it('muestra el vacío', () => {
    vi.mocked(usePlanes).mockReturnValue(
      consulta({ data: { items: [], page: 1, limit: 10, totalPages: 0 } }),
    );

    renderizar('/historial/2');

    expect(
      screen.getByRole('heading', { name: 'Sin planes' }),
    ).toBeInTheDocument();
  });

  it('informa un historial no disponible', () => {
    vi.mocked(usePlanes).mockReturnValue(
      consulta({
        data: undefined,
        isError: true,
        error: new ApiError('Sin acceso', 403, { kind: 'http' }),
      }),
    );

    renderizar('/historial/2');

    expect(
      screen.getByRole('heading', { name: 'Historial no disponible' }),
    ).toBeInTheDocument();
  });

  it('muestra el error de red y permite reintentar', async () => {
    const refetch = vi.fn<() => void>();
    vi.mocked(usePlanes).mockReturnValue(
      consulta({ isError: true, error: new Error('Sin conexión'), refetch }),
    );
    const user = userEvent.setup();

    renderizar('/historial/2');

    expect(
      screen.getByText('No se pudo cargar el historial'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('pagina el historial', async () => {
    vi.mocked(usePlanes).mockReturnValue(
      consulta({
        data: { items: [plan], page: 1, limit: 10, totalPages: 2 },
      }),
    );
    const user = userEvent.setup();

    renderizar('/historial/2');

    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(vi.mocked(usePlanes).mock.lastCall?.[0]).toMatchObject({ page: 2 });
  });
});
