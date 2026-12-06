import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { planesService } from './planes.service';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('planesService', () => {
  it('consulta el listado paginado y el detalle por identificador', async () => {
    const get = vi
      .spyOn(api, 'get')
      .mockResolvedValue({ items: [], page: 1, limit: 10, totalPages: 0 });

    await planesService.getPlanes({ page: 2, limit: 5 });
    await planesService.getPlanById(7);

    expect(get).toHaveBeenNthCalledWith(1, '/planes', {
      params: { page: 2, limit: 5 },
      signal: undefined,
    });
    expect(get).toHaveBeenNthCalledWith(2, '/planes/7', {
      signal: undefined,
    });
  });

  it('consulta el plan vigente por alumno', async () => {
    const plan = { id: 9 };
    const get = vi.spyOn(api, 'get').mockResolvedValue(plan);

    await expect(planesService.getPlanVigente(2)).resolves.toBe(plan);
    expect(get).toHaveBeenCalledWith('/planes/vigente/2', {
      signal: undefined,
    });
  });

  it('envía el cuerpo del alta a /planes', async () => {
    const plan = { id: 9, numeroPlan: 1 };
    const post = vi.spyOn(api, 'post').mockResolvedValue(plan);
    const body = {
      fechaDesde: '2026-01-05',
      cantidadSemanas: 4,
      alumnoId: 2,
      objetivoId: 3,
      movilidad: [1],
      core: [2],
      dias: [{ fuerza: [3] }],
      prescripcionesSemanales: [
        { series: 3, cantidadObjetivo: 10, rir: 2, segundosDeDescanso: 90 },
      ],
    };

    await expect(planesService.createPlan(body)).resolves.toBe(plan);
    expect(post).toHaveBeenCalledWith('/planes', body);
  });

  it('elimina el plan por identificador', async () => {
    const del = vi.spyOn(api, 'delete').mockResolvedValue(undefined);

    await planesService.deletePlan(7);

    expect(del).toHaveBeenCalledWith('/planes/7');
  });
});
