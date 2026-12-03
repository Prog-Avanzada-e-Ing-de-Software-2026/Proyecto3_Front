import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { PlanListado } from '../types';
import { PlanCard } from './PlanCard';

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

describe('PlanCard', () => {
  it('muestra el plan, el período y los enlaces del wireframe', () => {
    render(
      <MemoryRouter>
        <PlanCard plan={plan} puedeCopiar />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: 'Plan #3 · Fuerza' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Lucía Gomez')).toBeInTheDocument();
    expect(screen.getByText('15 oct – 12 nov')).toBeInTheDocument();
    expect(screen.getByText('4 semanas · 3 días')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver plan' })).toHaveAttribute(
      'href',
      '/planes/9',
    );
    expect(screen.getByRole('link', { name: 'Copiar' })).toHaveAttribute(
      'href',
      '/planes/nuevo/2',
    );
  });

  it('deshabilita la copia sin permiso de alta', () => {
    render(
      <MemoryRouter>
        <PlanCard plan={plan} puedeCopiar={false} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Copiar' })).toBeDisabled();
  });
});
