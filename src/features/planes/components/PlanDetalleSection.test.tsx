import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { useCan } from '../../auth/hooks/useCan';
import { useDeletePlan } from '../hooks/useDeletePlan';
import { usePlanById } from '../hooks/usePlanById';
import type { PlanDetalle } from '../types';
import { PlanDetalleSection } from './PlanDetalleSection';

vi.mock('../hooks/usePlanById', () => ({
  usePlanById: vi.fn<typeof usePlanById>(),
}));
vi.mock('../hooks/useDeletePlan', () => ({
  useDeletePlan: vi.fn<typeof import('../hooks/useDeletePlan').useDeletePlan>(),
}));
vi.mock('../../auth/hooks/useCan', () => ({
  useCan: vi.fn<typeof import('../../auth/hooks/useCan').useCan>(),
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

const mutateAsync = vi.fn<(planId: number) => Promise<void>>();

beforeEach(() => {
  mutateAsync.mockReset();
  mutateAsync.mockResolvedValue(undefined);
  vi.mocked(useCan).mockReturnValue(true);
  vi.mocked(useDeletePlan).mockReturnValue({
    mutateAsync,
  } as unknown as ReturnType<typeof useDeletePlan>);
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

  it('no muestra Eliminar sin callback de eliminación', () => {
    render(<PlanDetalleSection planId={9} onVolver={vi.fn<() => void>()} />);

    expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull();
  });

  it('no muestra Eliminar sin plan:eliminar', () => {
    vi.mocked(useCan).mockReturnValue(false);

    render(<PlanDetalleSection planId={9} onEliminado={vi.fn<() => void>()} />);

    expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull();
  });

  it('elimina el plan al confirmar y avisa al padre', async () => {
    const onEliminado = vi.fn<() => void>();
    const user = userEvent.setup();

    render(<PlanDetalleSection planId={9} onEliminado={onEliminado} />);

    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    await user.click(
      screen.getByRole('button', { name: 'Confirmar eliminación' }),
    );

    expect(mutateAsync).toHaveBeenCalledWith(9);
    await waitFor(() => expect(onEliminado).toHaveBeenCalledTimes(1));
  });

  it('muestra el bloqueo cuando el plan tiene entrenamientos', async () => {
    const onEliminado = vi.fn<() => void>();
    mutateAsync.mockRejectedValueOnce(
      new ApiError('Conflicto', 409, {
        kind: 'http',
        code: 'PLAN_CON_ENTRENAMIENTOS',
      }),
    );
    const user = userEvent.setup();

    render(<PlanDetalleSection planId={9} onEliminado={onEliminado} />);

    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    await user.click(
      screen.getByRole('button', { name: 'Confirmar eliminación' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo eliminar. El plan tiene entrenamientos asociados.',
    );
    expect(onEliminado).not.toHaveBeenCalled();
  });
});
