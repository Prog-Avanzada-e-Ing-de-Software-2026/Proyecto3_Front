import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { getObjetivosPlan } from './objetivos-plan.service';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getObjetivosPlan', () => {
  it('consulta los objetivos de plan con paginación', async () => {
    const page = {
      items: [{ id: 3, nombre: 'Fuerza', descripcion: null }],
      page: 2,
      limit: 5,
      totalPages: 1,
    };
    const get = vi.spyOn(api, 'get').mockResolvedValue(page);

    await expect(getObjetivosPlan({ page: 2, limit: 5 })).resolves.toBe(page);
    expect(get).toHaveBeenCalledWith('/objetivos-plan', {
      params: { page: 2, limit: 5 },
      signal: undefined,
    });
  });
});
