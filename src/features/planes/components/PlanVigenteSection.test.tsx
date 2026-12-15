import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDeletePlan } from '../hooks/useDeletePlan';
import { usePlanVigente } from '../hooks/usePlanVigente';
import type { PlanDetalle } from '../types';
import { PlanVigenteSection } from './PlanVigenteSection';

vi.mock('../hooks/usePlanVigente', () => ({
  usePlanVigente: vi.fn<typeof usePlanVigente>(),
}));
vi.mock('../hooks/useDeletePlan', () => ({
  useDeletePlan: vi.fn<typeof import('../hooks/useDeletePlan').useDeletePlan>(),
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

const mutateAsync = vi.fn<(planId: number) => Promise<void>>();

beforeEach(() => {
  mutateAsync.mockReset();
  mutateAsync.mockResolvedValue(undefined);
  vi.mocked(useDeletePlan).mockReturnValue({
    mutateAsync,
  } as unknown as ReturnType<typeof useDeletePlan>);
  vi.mocked(usePlanVigente).mockReturnValue({
    data: detalle,
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanVigente>);
});

describe('PlanVigenteSection', () => {
  it('muestra «Modificar» y «Eliminar» cuando recibe los handlers', async () => {
    const onModificar = vi.fn<(plan: PlanDetalle) => void>();
    const onEliminado = vi.fn<() => void>();
    const user = userEvent.setup();

    render(
      <PlanVigenteSection
        alumnoId={2}
        onModificar={onModificar}
        onEliminado={onEliminado}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Eliminar' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Modificar' }));
    expect(onModificar).toHaveBeenCalledWith(detalle);
  });

  it('elimina el plan vigente después de confirmar', async () => {
    const onEliminado = vi.fn<() => void>();
    const user = userEvent.setup();

    render(<PlanVigenteSection alumnoId={2} onEliminado={onEliminado} />);

    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(
      await screen.findByRole('alertdialog', { name: 'Eliminar plan' }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Confirmar eliminación' }),
    );

    expect(mutateAsync).toHaveBeenCalledWith(9);
    expect(onEliminado).toHaveBeenCalledTimes(1);
  });

  it('no llama a la API si se cancela la eliminación', async () => {
    const onEliminado = vi.fn<() => void>();
    const user = userEvent.setup();

    render(<PlanVigenteSection alumnoId={2} onEliminado={onEliminado} />);

    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    await user.click(await screen.findByRole('button', { name: 'Volver' }));

    expect(mutateAsync).not.toHaveBeenCalled();
    expect(onEliminado).not.toHaveBeenCalled();
  });

  it('no muestra acciones cuando no recibe handlers', () => {
    render(<PlanVigenteSection alumnoId={2} />);

    expect(
      screen.queryByRole('button', { name: 'Modificar' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Eliminar' }),
    ).not.toBeInTheDocument();
  });
});
