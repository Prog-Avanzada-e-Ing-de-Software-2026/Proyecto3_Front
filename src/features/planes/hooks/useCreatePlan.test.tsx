import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { planesService } from '../api/planes.service';
import type { CrearPlanRequest } from '../types';
import { useCreatePlan } from './useCreatePlan';

vi.mock('../api/planes.service', () => ({
  planesService: {
    createPlan: vi.fn<typeof planesService.createPlan>(),
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
});

const body: CrearPlanRequest = {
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

function wrapperConCliente(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

describe('useCreatePlan', () => {
  it('crea el plan e invalida las consultas de planes', async () => {
    vi.mocked(planesService.createPlan).mockResolvedValue({
      numeroPlan: 4,
    } as never);
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useCreatePlan(), {
      wrapper: wrapperConCliente(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync(body);
    });

    expect(planesService.createPlan).toHaveBeenCalledWith(body);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['planes'] });
  });
});
