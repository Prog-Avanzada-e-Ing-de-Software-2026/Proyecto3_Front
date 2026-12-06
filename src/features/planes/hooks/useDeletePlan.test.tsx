import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { planesService } from '../api/planes.service';
import { useDeletePlan } from './useDeletePlan';

vi.mock('../api/planes.service', () => ({
  planesService: {
    deletePlan: vi.fn<typeof planesService.deletePlan>(),
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
});

function wrapperConCliente(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

describe('useDeletePlan', () => {
  it('elimina el plan e invalida las consultas de planes', async () => {
    vi.mocked(planesService.deletePlan).mockResolvedValue(undefined);
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useDeletePlan(), {
      wrapper: wrapperConCliente(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync(7);
    });

    expect(planesService.deletePlan).toHaveBeenCalledWith(7);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['planes'] });
  });
});
