import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePlanes } from '../hooks/usePlanes';
import type { PlanListado } from '../types';
import { PlanHistorialSection } from './PlanHistorialSection';

vi.mock('../hooks/usePlanes', () => ({
  usePlanes: vi.fn<typeof usePlanes>(),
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

function consulta(items: PlanListado[] = [plan]) {
  return {
    data: { items, page: 1, limit: 10, totalPages: 1 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn<() => void>(),
  } as unknown as ReturnType<typeof usePlanes>;
}

beforeEach(() => {
  vi.mocked(usePlanes).mockReturnValue(consulta());
});

describe('PlanHistorialSection', () => {
  it('lista los planes y permite verlos o registrar uno nuevo', async () => {
    const onVerPlan = vi.fn<(planId: number) => void>();
    const onCrear = vi.fn<() => void>();
    const user = userEvent.setup();

    render(
      <PlanHistorialSection
        alumnoId={2}
        onVerPlan={onVerPlan}
        onCrear={onCrear}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Historial de planes' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver plan' }));
    expect(onVerPlan).toHaveBeenCalledWith(9);

    await user.click(screen.getByRole('button', { name: 'Registrar plan' }));
    expect(onCrear).toHaveBeenCalledTimes(1);
  });

  it('muestra el vacío cuando el alumno no tiene planes', () => {
    vi.mocked(usePlanes).mockReturnValue(consulta([]));

    render(
      <PlanHistorialSection
        alumnoId={2}
        onVerPlan={vi.fn<(planId: number) => void>()}
        onCrear={vi.fn<() => void>()}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Sin planes' }),
    ).toBeInTheDocument();
  });
});
