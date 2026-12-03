import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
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
  return render(
    <MemoryRouter>
      <PlanHistorialCard
        plan={{ ...plan, ...overrides }}
        volverA="/historial/2"
      />
    </MemoryRouter>,
  );
}

describe('PlanHistorialCard', () => {
  it('muestra la situación, el autor y el enlace al detalle', () => {
    renderizar();

    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Vigente')).toBeInTheDocument();
    expect(screen.getByText('Lucía Ríos')).toBeInTheDocument();
    expect(screen.getByText('15 oct – 12 nov')).toBeInTheDocument();
    expect(screen.getByText('4 semanas · 3 días')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver plan' })).toHaveAttribute(
      'href',
      '/planes/9',
    );
  });

  it.each([
    ['finalizado', 'Finalizado'],
    ['futuro', 'Futuro'],
  ] as const)('etiqueta la situación %s', (situacion, etiqueta) => {
    renderizar({ situacion });

    expect(screen.getByText(etiqueta)).toBeInTheDocument();
  });
});
