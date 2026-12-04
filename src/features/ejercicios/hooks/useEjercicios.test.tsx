import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import type { EjerciciosParams } from '../types';
import { useEjercicios } from './useEjercicios';

afterEach(() => vi.restoreAllMocks());

it('waits for a filter and can search by category alone', async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const get = vi.spyOn(api, 'get').mockResolvedValue({
    items: [],
    page: 1,
    limit: 10,
    totalPages: 0,
  });
  const pagination: EjerciciosParams = { page: 1, limit: 10 };

  const { result, rerender } = renderHook(
    (params: EjerciciosParams) => useEjercicios(params),
    {
      initialProps: pagination,
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  );

  expect(result.current.fetchStatus).toBe('idle');
  expect(get).not.toHaveBeenCalled();

  rerender({ ...pagination, categoriaId: 3 });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(get).toHaveBeenCalledWith('/ejercicios', {
    params: { ...pagination, categoriaId: 3 },
    signal: expect.any(AbortSignal),
  });
});
