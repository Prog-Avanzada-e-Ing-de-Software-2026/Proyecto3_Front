import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { PlanListado } from '../types';
import { PlanHistorialCard } from './PlanHistorialCard';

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

function renderizar(overrides: Partial<PlanListado> = {}) {
  const onVerPlan = vi.fn<(planId: number) => void>();
  render(
    <PlanHistorialCard
      plan={{ ...plan, ...overrides }}
      onVerPlan={onVerPlan}
    />,
  );
  return { onVerPlan };
}

describe('PlanHistorialCard', () => {
  it('muestra la situación, el autor y abre el detalle', async () => {
    const { onVerPlan } = renderizar();
    const user = userEvent.setup();

    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Vigente')).toBeInTheDocument();
    expect(screen.getByText('Lucía Ríos')).toBeInTheDocument();
    expect(screen.getByText('15 oct – 12 nov')).toBeInTheDocument();
    expect(screen.getByText('4 semanas · 3 días')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ver plan' }));
    expect(onVerPlan).toHaveBeenCalledWith(9);
  });

  it.each([
    ['finalizado', 'Finalizado'],
    ['futuro', 'Futuro'],
  ] as const)('etiqueta la situación %s', (situacion, etiqueta) => {
    renderizar({ situacion });

    expect(screen.getByText(etiqueta)).toBeInTheDocument();
  });
});
