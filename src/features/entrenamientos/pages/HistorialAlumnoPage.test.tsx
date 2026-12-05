import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../../App';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import { AuthContext } from '../../auth/context/AuthContext';

function renderHistorial(rol = 'Alumno') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext
        value={{
          user: { id: 7, email: 'usuario@example.test', rol, permisos: [] },
          isLoading: false,
          error: null,
          logout: vi.fn<() => Promise<void>>(),
          updateSession: vi.fn<() => void>(),
        }}
      >
        <MemoryRouter initialEntries={['/historial']}>
          <App />
        </MemoryRouter>
      </AuthContext>
    </QueryClientProvider>,
  );
}

afterEach(() => vi.restoreAllMocks());

describe('HU 9 · Historial del Alumno', () => {
  it('waits for the alumno profile and then loads the first 10 without dates', async () => {
    let resolveProfile!: (profile: {
      id: number;
      profesorAsignado: null;
    }) => void;
    const profile = new Promise<{ id: number; profesorAsignado: null }>(
      (resolve) => {
        resolveProfile = resolve;
      },
    );
    const get = vi
      .spyOn(api, 'get')
      .mockReturnValueOnce(profile)
      .mockResolvedValueOnce({
        items: [
          {
            id: 81,
            fecha: '2026-12-01T11:00:00Z',
            plan: { id: 5, numeroPlan: 12 },
          },
        ],
        page: 1,
        limit: 10,
        totalPages: 1,
      });

    renderHistorial();
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith('/alumnos/me', expect.anything()),
    );
    expect(get).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando perfil');

    resolveProfile({ id: 42, profesorAsignado: null });
    expect(await screen.findByRole('cell', { name: 'Plan 12' })).toBeVisible();
    expect(get).toHaveBeenNthCalledWith(2, '/entrenamientos/historial/42', {
      params: { page: 1, limit: 10 },
      signal: expect.any(AbortSignal),
    });
  });

  it.each([
    [
      new ApiError('Perfil inactivo', 403, { kind: 'http' }),
      'No tenés acceso a este historial.',
    ],
    [
      new ApiError('Sin conexión', 0, { kind: 'network' }),
      'No se pudo cargar tu perfil.',
    ],
  ])(
    'shows the profile error without requesting any training data',
    async (error, message) => {
      const get = vi.spyOn(api, 'get').mockRejectedValue(error);
      renderHistorial();
      expect(await screen.findByRole('alert')).toHaveTextContent(message);
      expect(get).toHaveBeenCalledTimes(1);
    },
  );

  it('keeps the alumno history route private to the Alumno role', async () => {
    const get = vi.spyOn(api, 'get');
    renderHistorial('Profesor');
    expect(
      await screen.findByRole('heading', { name: 'Inicio' }),
    ).toBeVisible();
    expect(get).not.toHaveBeenCalled();
  });
});
