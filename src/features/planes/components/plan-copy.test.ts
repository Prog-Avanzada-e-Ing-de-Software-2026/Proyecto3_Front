import { describe, expect, it } from 'vitest';
import { valoresDesdePlan } from './plan-copy';
import type { PlanDetalle } from '../types';

function detalle(overrides: Partial<PlanDetalle> = {}): PlanDetalle {
  return {
    id: 9,
    numeroPlan: 3,
    fechaDesde: '2026-10-15',
    fechaHasta: '2026-11-12',
    fechaRegistro: '2026-10-15T10:00:00.000Z',
    comentario: 'Plan base',
    alumno: { id: 20, nombre: 'Alumno Uno' },
    profesorId: 10,
    objetivo: { id: 3, nombre: 'Fuerza' },
    movilidad: [{ ejercicioId: 1, nombre: 'Movilidad', orden: 1, foto: null }],
    core: [{ ejercicioId: 2, nombre: 'Core', orden: 1, foto: null }],
    dias: [
      {
        id: 101,
        orden: 1,
        ejercicios: [{ ejercicioId: 3, nombre: 'Press', orden: 1, foto: null }],
      },
    ],
    prescripcionesSemanales: [1, 2, 3, 4].map((nroSemana) => ({
      nroSemana,
      series: 4,
      cantidadObjetivo: 8,
      rir: 2,
      segundosDeDescanso: 90,
    })),
    situacion: 'vigente',
    ...overrides,
  };
}

describe('valoresDesdePlan', () => {
  it('usa los valores por defecto cuando RIR o descanso vienen nulos', () => {
    const plan = detalle({
      prescripcionesSemanales: [
        {
          nroSemana: 1,
          series: 5,
          cantidadObjetivo: 6,
          rir: null,
          segundosDeDescanso: null,
        },
      ],
    });

    expect(
      valoresDesdePlan(plan, { alumnoId: 20 }).prescripcionesSemanales[0],
    ).toEqual({
      series: 5,
      cantidadObjetivo: 6,
      rir: 2,
      segundosDeDescanso: 90,
    });
  });

  it('deja el comentario vacío cuando el origen no tiene comentario', () => {
    expect(
      valoresDesdePlan(detalle({ comentario: null }), { alumnoId: 20 })
        .comentario,
    ).toBe('');
  });

  it('usa el alumno indicado y no el del plan de origen', () => {
    expect(valoresDesdePlan(detalle(), { alumnoId: 35 }).alumnoId).toBe(35);
  });
});
