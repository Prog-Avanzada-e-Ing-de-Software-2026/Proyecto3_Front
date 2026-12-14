import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { planesService } from '../api/planes.service';
import { usePlanes } from './usePlanes';

vi.mock('../api/planes.service', () => ({
  planesService: {
    getPlanes: vi.fn<typeof planesService.getPlanes>(),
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

describe('usePlanes', () => {
  it('consulta el listado con la página y el límite', async () => {
    const pagina = { items: [], page: 2, limit: 5, totalPages: 0 };
    vi.mocked(planesService.getPlanes).mockResolvedValue(pagina);

    const { result } = renderHook(() => usePlanes({ page: 2, limit: 5 }), {
      wrapper,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(pagina);
    expect(planesService.getPlanes).toHaveBeenCalledWith(
      { page: 2, limit: 5 },
      expect.any(AbortSignal),
    );
  });
});
