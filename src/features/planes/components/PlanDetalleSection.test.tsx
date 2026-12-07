import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { usePlanById } from '../hooks/usePlanById';
import type { PlanDetalle } from '../types';
import { PlanDetalleSection } from './PlanDetalleSection';

vi.mock('../hooks/usePlanById', () => ({
  usePlanById: vi.fn<typeof usePlanById>(),
}));
vi.mock('../../auth/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 1, permisos: ['plan:editar'] },
    isLoading: false,
  }),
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
  movilidad: [],
  core: [],
  dias: [],
  prescripcionesSemanales: [],
  situacion: 'vigente',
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

beforeEach(() => {
  vi.mocked(usePlanById).mockReturnValue(consulta());
});

describe('PlanDetalleSection', () => {
  it('muestra el plan y vuelve al historial', async () => {
    const onVolver = vi.fn<() => void>();
    const user = userEvent.setup();

    render(<PlanDetalleSection planId={9} onVolver={onVolver} />);

    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Registrado:/)).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Volver al historial' }),
    );
    expect(onVolver).toHaveBeenCalledTimes(1);
  });

  it('informa cuando el plan no está disponible', () => {
    vi.mocked(usePlanById).mockReturnValue(
      consulta({
        data: undefined,
        isError: true,
        error: new ApiError('No encontrado', 404, { kind: 'http' }),
      }),
    );

    render(<PlanDetalleSection planId={9} onVolver={vi.fn<() => void>()} />);

    expect(
      screen.getByRole('heading', { name: 'Plan no disponible' }),
    ).toBeInTheDocument();
  });
});
