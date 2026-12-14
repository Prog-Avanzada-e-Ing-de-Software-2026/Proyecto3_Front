import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { planesService } from '../api/planes.service';
import { usePlanById } from './usePlanById';

vi.mock('../api/planes.service', () => ({
  planesService: {
    getPlanById: vi.fn<typeof planesService.getPlanById>(),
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

describe('usePlanById', () => {
  it('consulta el detalle por identificador', async () => {
    const detalle = { id: 7 } as never;
    vi.mocked(planesService.getPlanById).mockResolvedValue(detalle);

    const { result } = renderHook(() => usePlanById(7), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBe(detalle);
    expect(planesService.getPlanById).toHaveBeenCalledWith(
      7,
      expect.any(AbortSignal),
    );
  });

  it('no consulta con un identificador inválido', () => {
    const { result } = renderHook(() => usePlanById(0), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
    expect(planesService.getPlanById).not.toHaveBeenCalled();
  });
});
