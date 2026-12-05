import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { planesService } from '../api/planes.service';
import { useAlumnosAsignados } from './useAlumnosAsignados';

vi.mock('../api/planes.service', () => ({
  planesService: {
    getAlumnosAsignados: vi.fn<typeof planesService.getAlumnosAsignados>(),
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
});

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useAlumnosAsignados', () => {
  it('consulta los alumnos con los parámetros recibidos', async () => {
    const pagina = {
      items: [{ id: 2, nombre: 'Sofía', activo: true }],
      page: 1,
      limit: 10,
      totalPages: 1,
    };
    vi.mocked(planesService.getAlumnosAsignados).mockResolvedValue(pagina);

    const { result } = renderHook(
      () => useAlumnosAsignados({ nombre: ' so ', page: 1, limit: 10 }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(pagina);
    expect(planesService.getAlumnosAsignados).toHaveBeenCalledWith(
      { nombre: 'so', page: 1, limit: 10 },
      expect.any(AbortSignal),
    );
  });
});
