import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../../App';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import { mockNativeDialog } from '../../../test/mockNativeDialog';
import { AuthContext } from '../../auth/context/AuthContext';

const alumnos = [
  { id: 42, nombre: 'Sofía Pérez', observaciones: null, activo: true },
  { id: 43, nombre: 'Martín Gómez', observaciones: null, activo: true },
  { id: 44, nombre: 'Laura Paz', observaciones: null, activo: false },
];
const resumen = {
  id: 81,
  fecha: '2026-12-02T01:00:00Z',
  plan: { id: 5, numeroPlan: 12 },
};
const page = (items: unknown[]) => ({
  items,
  page: 1,
  limit: 10,
  totalPages: 1,
});
const forbidden = new ApiError('Acceso denegado', 403);

function renderMisAlumnos({
  canConsult = true,
  historial = page([resumen]),
  detalle = { ...resumen, comentario: 'Completó las series.', ejercicios: [] },
}: {
  canConsult?: boolean;
  historial?: ReturnType<typeof page> | ApiError;
  detalle?: object;
} = {}) {
  const get = vi
    .spyOn(api, 'get')
    .mockImplementation(
      async <T,>(
        url: string,
        options?: { params?: { incluirInactivos?: boolean } },
      ) => {
        const responses: Record<string, unknown> = {
          '/alumnos/asignados': page(
            options?.params?.incluirInactivos
              ? alumnos
              : alumnos.filter(({ activo }) => activo),
          ),
          '/planes': page([]),
          '/entrenamientos/historial/42': historial,
          '/entrenamientos/historial/43': page([]),
          '/entrenamientos/historial/44': page([resumen]),
          '/entrenamientos/81': detalle,
        };
        const response =
          responses[url] ?? new ApiError('Sin plan vigente', 404);
        if (response instanceof Error) throw response;
        return response as T;
      },
    );
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createMemoryRouter([{ path: '*', element: <App /> }], {
    initialEntries: ['/mis-alumnos'],
  });
  render(
    <QueryClientProvider client={client}>
      <AuthContext
        value={{
          user: {
            id: 7,
            email: 'profesor@example.test',
            rol: 'Profesor',
            permisos: canConsult ? ['entrenamiento:consultar'] : [],
          },
          isLoading: false,
          error: null,
          logout: vi.fn<() => Promise<void>>(),
          updateSession: vi.fn<() => void>(),
        }}
      >
        <RouterProvider router={router} />
      </AuthContext>
    </QueryClientProvider>,
  );
  return get;
}

async function openFicha(
  user: ReturnType<typeof userEvent.setup>,
  nombre: string,
) {
  const alumno = (await screen.findByText(nombre)).closest('li')!;
  await user.click(within(alumno).getByRole('button', { name: 'Ver ficha' }));
}

const entrenamientosTab = () =>
  screen.getByRole('tab', { name: 'Entrenamientos' });

mockNativeDialog();
afterEach(() => vi.restoreAllMocks());

describe('HU 9 · Historial en la ficha del Profesor', () => {
  it('consulta al Alumno seleccionado, abre el detalle y reinicia los filtros al cambiar de ficha', async () => {
    const get = renderMisAlumnos();
    const user = userEvent.setup();
    await openFicha(user, 'Sofía Pérez');
    expect(
      get.mock.calls.some(([url]) => url.startsWith('/entrenamientos')),
    ).toBe(false);
    await user.click(entrenamientosTab());

    expect(await screen.findByRole('cell', { name: 'Plan 12' })).toBeVisible();
    expect(get).toHaveBeenCalledWith('/entrenamientos/historial/42', {
      params: { page: 1, limit: 10 },
      signal: expect.any(AbortSignal),
    });
    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '01/12/2026' },
    });
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(get).toHaveBeenCalledWith('/entrenamientos/historial/42', {
      params: { page: 1, limit: 10, fechaDesde: '2026-12-01' },
      signal: expect.any(AbortSignal),
    });

    const verDetalle = await screen.findByRole('button', {
      name: 'Ver detalle',
    });
    await user.click(verDetalle);
    const dialog = within(
      screen.getByRole('dialog', { name: 'Detalle del entrenamiento' }),
    );
    expect(await dialog.findByText('Completó las series.')).toBeVisible();
    expect(get).toHaveBeenCalledWith('/entrenamientos/81', expect.anything());
    await user.click(dialog.getByRole('button', { name: 'Cerrar' }));
    expect(verDetalle).toHaveFocus();

    await user.click(
      screen.getByRole('button', { name: 'Volver a mis alumnos' }),
    );
    await openFicha(user, 'Martín Gómez');
    await user.click(entrenamientosTab());
    expect(
      await screen.findByText('Todavía no hay entrenamientos registrados.'),
    ).toBeVisible();
    expect(screen.getByLabelText('Desde')).toHaveValue('');
    expect(get).toHaveBeenCalledWith('/entrenamientos/historial/43', {
      params: { page: 1, limit: 10 },
      signal: expect.any(AbortSignal),
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('consulta el historial aunque la sesión no liste el permiso', async () => {
    const get = renderMisAlumnos({ canConsult: false });
    const user = userEvent.setup();
    await openFicha(user, 'Sofía Pérez');
    await user.click(entrenamientosTab());
    expect(await screen.findByRole('cell', { name: 'Plan 12' })).toBeVisible();
    expect(get).toHaveBeenCalledWith(
      '/entrenamientos/historial/42',
      expect.anything(),
    );
  });

  it('[RN-35] muestra el historial y el detalle de un Alumno asignado dado de baja', async () => {
    const get = renderMisAlumnos();
    const user = userEvent.setup();
    await screen.findByText('Sofía Pérez');
    expect(screen.queryByText('Laura Paz')).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('checkbox', { name: 'Mostrar inactivos' }),
    );
    await openFicha(user, 'Laura Paz');
    await user.click(entrenamientosTab());

    expect(await screen.findByRole('cell', { name: 'Plan 12' })).toBeVisible();
    expect(get).toHaveBeenCalledWith('/entrenamientos/historial/44', {
      params: { page: 1, limit: 10 },
      signal: expect.any(AbortSignal),
    });
    await user.click(screen.getByRole('button', { name: 'Ver detalle' }));
    expect(await screen.findByText('Completó las series.')).toBeVisible();
  });

  it('informa un 403 del listado', async () => {
    renderMisAlumnos({ historial: forbidden });
    const user = userEvent.setup();
    await openFicha(user, 'Sofía Pérez');
    await user.click(entrenamientosTab());
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No tenés acceso a este historial.',
    );
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('informa un 403 al abrir un entrenamiento', async () => {
    renderMisAlumnos({ detalle: forbidden });
    const user = userEvent.setup();
    await openFicha(user, 'Sofía Pérez');
    await user.click(entrenamientosTab());
    await user.click(
      await screen.findByRole('button', { name: 'Ver detalle' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No tenés acceso a este entrenamiento.',
    );
  });
});
