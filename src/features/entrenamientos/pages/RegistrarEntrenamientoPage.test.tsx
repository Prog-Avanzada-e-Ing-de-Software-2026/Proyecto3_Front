import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../../App';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';
import { AuthContext } from '../../auth/context/AuthContext';

const plan = {
  numeroPlan: 2,
  movilidad: [],
  core: [],
  dias: [
    {
      orden: 1,
      ejercicios: [
        { ejercicioId: 9, nombre: 'Sentadilla', orden: 1, foto: null },
      ],
    },
  ],
  prescripcionesSemanales: [],
};

function renderPage(startAtHome = false) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createMemoryRouter([{ path: '*', element: <App /> }], {
    initialEntries: startAtHome ? ['/'] : ['/', '/entrenar'],
  });
  render(
    <QueryClientProvider client={client}>
      <AuthContext
        value={{
          user: {
            id: 7,
            email: 'alumno@example.test',
            rol: 'Alumno',
            permisos: ['entrenamiento:crear'],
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
  return { client, router };
}

function mockPlan() {
  return vi
    .spyOn(api, 'get')
    .mockResolvedValueOnce({ id: 42 })
    .mockResolvedValueOnce(plan)
    .mockResolvedValue({ ultimaCarga: null });
}

const noPlan = new ApiError('Sin plan', 404, {
  code: 'PLAN_VIGENTE_NO_ENCONTRADO',
});
const finalizeButton = { name: 'Finalizar entrenamiento' };
const finalize = () => screen.getByRole('button', finalizeButton);
const confirm = () =>
  screen.findByRole('button', { name: 'Registrar entrenamiento' });
const editor = () => within(screen.getByRole('group', { name: 'Sentadilla' }));
const addSentadilla = async (user: ReturnType<typeof userEvent.setup>) =>
  user.click(await screen.findByRole('button', { name: 'Agregar Sentadilla' }));

afterEach(() => vi.restoreAllMocks());

describe('HU 8 · Registrar entrenamiento', () => {
  it('espera el perfil y habilita el registro con el plan propio', async () => {
    let resolveProfile!: (value: unknown) => void;
    const profile = new Promise((resolve) => {
      resolveProfile = resolve;
    });
    const get = vi
      .spyOn(api, 'get')
      .mockReturnValueOnce(profile)
      .mockResolvedValueOnce(plan);
    renderPage(true);
    await userEvent.click(
      within(screen.getByRole('navigation')).getByRole('link', {
        name: 'Entrenar',
      }),
    );
    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
    expect(screen.queryByRole('button', finalizeButton)).toBeNull();
    resolveProfile({ id: 42 });
    expect(await screen.findByRole('button', finalizeButton)).toBeEnabled();
    expect(get).toHaveBeenNthCalledWith(
      2,
      '/planes/vigente/42',
      expect.anything(),
    );
  });

  it('bloquea si el plan vigente no existe', async () => {
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ id: 42 })
      .mockRejectedValue(noPlan);
    renderPage();
    expect(await screen.findByText(/Necesitás un plan vigente/)).toBeVisible();
    expect(screen.queryByRole('button', finalizeButton)).toBeNull();
  });

  it('diferencia el rechazo de un perfil inactivo', async () => {
    const get = vi
      .spyOn(api, 'get')
      .mockRejectedValue(new ApiError('Inactivo', 403));
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /No tenés acceso/,
    );
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('permite reintentar una consulta de plan fallida', async () => {
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ id: 42 })
      .mockRejectedValueOnce(new ApiError('No disponible', 503))
      .mockResolvedValue(plan);
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cargar tu plan',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('button', finalizeButton)).toBeEnabled();
  });

  it('envía una sola vez y confirma el plan asignado por el servidor', async () => {
    const get = mockPlan();
    let resolveSave!: (value: unknown) => void;
    const pending = new Promise((resolve) => {
      resolveSave = resolve;
    });
    const post = vi.spyOn(api, 'post').mockReturnValue(pending);
    const { client, router } = renderPage();
    const user = userEvent.setup();
    await addSentadilla(user);
    await user.type(editor().getByLabelText('Cantidad'), '8');
    await user.type(
      screen.getByLabelText('Comentario (opcional)'),
      ' Registro ',
    );
    const historyKey = ['entrenamientos', 'historial', 42, { page: 1 }];
    client.setQueryData(historyKey, { items: [] });

    await user.click(finalize());
    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      'no se puede modificar ni eliminar',
    );
    await user.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(editor().getByLabelText('Cantidad')).toHaveValue(8);
    expect(post).not.toHaveBeenCalled();
    await user.click(finalize());
    await user.dblClick(await confirm());
    expect(post).toHaveBeenCalledExactlyOnceWith('/entrenamientos', {
      comentario: 'Registro',
      ejercicios: [{ ejercicioId: 9, series: [{ cantidad: 8 }] }],
    });
    expect(screen.getByRole('button', { name: 'Registrando…' })).toBeDisabled();
    await act(() => router.navigate(-1));
    expect(screen.getAllByRole('alertdialog')).toHaveLength(1);

    resolveSave({
      id: 25,
      fecha: '2026-12-06T18:00:00Z',
      plan: { id: 4, numeroPlan: 7 },
    });
    expect(await screen.findByText('Entrenamiento registrado.')).toBeVisible();
    expect(screen.getByRole('status')).toHaveFocus();
    expect(screen.getByText(/6 dic 2026.*Plan 7/)).toBeVisible();
    expect(screen.getByLabelText('Comentario (opcional)')).toHaveValue('');
    expect(client.getQueryState(historyKey)?.isInvalidated).toBe(true);
    expect(
      get.mock.calls.filter(
        ([url]) => url === '/entrenamientos/ultima-carga/9',
      ),
    ).toHaveLength(2);
    await act(() => router.navigate(-1));
    const home = await screen.findByRole('heading', { name: 'Inicio' });
    expect(home).toBeVisible();
  });
  it('conserva el formulario y bloquea el envío si el plan dejó de estar vigente', async () => {
    const get = mockPlan().mockImplementation(async (url) => {
      if (url === '/planes/vigente/42') throw noPlan;
      throw new Error(`Consulta inesperada: ${url}`);
    });
    vi.spyOn(api, 'post').mockRejectedValue(
      new ApiError('Sin plan', 409, { code: 'PLAN_VIGENTE_NO_ENCONTRADO' }),
    );
    renderPage();
    const user = userEvent.setup();
    await addSentadilla(user);
    await user.type(editor().getByLabelText('Cantidad'), '10');
    await user.click(finalize());
    await user.click(await confirm());
    expect(await screen.findByText(/Necesitás un plan vigente/)).toBeVisible();
    await waitFor(() => expect(finalize()).toBeDisabled());
    expect(
      get.mock.calls.filter(([url]) => url === '/planes/vigente/42'),
    ).toHaveLength(2);
    expect(editor().getByLabelText('Cantidad')).toHaveValue(10);
  });
});
