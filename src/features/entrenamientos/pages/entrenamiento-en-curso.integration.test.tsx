import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../../App';
import { api } from '../../../lib/api';
import { AuthContext } from '../../auth/context/AuthContext';

function renderEntrenar() {
  const responses: Record<string, unknown> = {
    '/alumnos/me': { id: 42 },
    '/planes/vigente/42': {
      numeroPlan: 1,
      movilidad: [{ ejercicioId: 3, nombre: 'Rotación', foto: null }],
      core: [],
      dias: ['Sentadilla', 'Remo'].map((nombre, index) => ({
        orden: index + 1,
        ejercicios: [{ ejercicioId: index + 7, nombre, foto: null }],
      })),
      prescripcionesSemanales: [8, 12].map((cantidadObjetivo, index) => ({
        nroSemana: index + 1,
        series: index + 2,
        cantidadObjetivo,
        rir: null,
        segundosDeDescanso: null,
      })),
    },
    '/entrenamientos/historial/42': {
      items: [],
      page: 1,
      limit: 10,
      totalPages: 0,
    },
  };
  vi.spyOn(api, 'get').mockImplementation(
    async <T,>(url: string) => (responses[url] ?? { ultimaCarga: null }) as T,
  );

  const router = createMemoryRouter([{ path: '*', element: <App /> }], {
    initialEntries: ['/', '/entrenar'],
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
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
  return router;
}

const editor = (nombre: string) =>
  within(screen.getByRole('group', { name: nombre }));
const menu = () => within(screen.getByRole('navigation'));

afterEach(() => vi.restoreAllMocks());

describe('HU 8 · Entrenamiento en curso', () => {
  it('pregunta antes de ir a otra sección y solo descarta si el Alumno confirma', async () => {
    renderEntrenar();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole('button', { name: 'Agregar Sentadilla' }),
    );
    await user.type(editor('Sentadilla').getByLabelText('Cantidad'), '8');
    const comentario = screen.getByLabelText('Comentario (opcional)');
    await user.type(comentario, 'Con pausa');
    const historial = menu().getByRole('link', { name: 'Historial' });

    await user.click(historial);
    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      /se perderá/i,
    );
    await user.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(comentario).toHaveValue('Con pausa');
    expect(editor('Sentadilla').getByLabelText('Cantidad')).toHaveValue(8);

    await user.click(historial);
    await user.click(
      await screen.findByRole('button', { name: 'Salir y descartar' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Historial' }),
    ).toBeVisible();
    await user.click(menu().getByRole('link', { name: 'Entrenar' }));
    expect(await screen.findByLabelText('Comentario (opcional)')).toHaveValue(
      '',
    );
    expect(screen.queryByRole('group', { name: 'Sentadilla' })).toBeNull();
  });

  it('detecta el comentario al ir hacia atrás y deja salir con el formulario limpio', async () => {
    const router = renderEntrenar();
    const user = userEvent.setup();
    const comentario = await screen.findByLabelText('Comentario (opcional)');
    await user.type(comentario, 'Borrador');
    await act(() => router.navigate(-1));
    await user.click(
      await screen.findByRole('button', { name: 'Seguir editando' }),
    );
    expect(comentario).toHaveValue('Borrador');
    await user.clear(comentario);
    await act(() => router.navigate(-1));
    expect(
      await screen.findByRole('heading', { name: 'Inicio' }),
    ).toBeVisible();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('mantiene tarjetas independientes y abre una tarjeta cerrada con errores', async () => {
    renderEntrenar();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole('button', { name: 'Agregar Sentadilla' }),
    );
    await user.click(screen.getByRole('button', { name: 'Agregar Rotación' }));
    await user.type(editor('Rotación').getByLabelText('Cantidad'), '6');

    const rotacion = editor('Rotación');
    const ultimaCarga = rotacion.getByRole('button', {
      name: 'Ver última carga',
    });
    const sinCarga = /Todavía no realizaste este ejercicio/;
    expect(ultimaCarga).toHaveAttribute('aria-expanded', 'false');
    await user.click(ultimaCarga);
    expect(await rotacion.findByText(sinCarga)).toBeVisible();
    await user.click(ultimaCarga);
    expect(ultimaCarga).toHaveAttribute('aria-expanded', 'false');
    expect(rotacion.getByText(sinCarga)).not.toBeVisible();
    expect(rotacion.getByLabelText('Cantidad')).toHaveValue(6);
    await user.click(ultimaCarga);
    expect(rotacion.getByText(sinCarga)).toBeVisible();

    await user.click(rotacion.getByRole('button', { name: 'Completado' }));
    expect(
      rotacion.getByRole('button', { name: 'Expandir Rotación' }),
    ).toHaveFocus();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(editor('Rotación').queryByRole('spinbutton')).toBeNull();
    expect(editor('Sentadilla').getByLabelText('Cantidad')).toBeVisible();
    expect(editor('Sentadilla').queryByRole('alert')).toBeNull();
    await user.click(
      editor('Rotación').getByRole('button', { name: 'Expandir Rotación' }),
    );
    expect(editor('Rotación').getByLabelText('Cantidad')).toHaveValue(6);

    await user.click(
      editor('Sentadilla').getByRole('button', { name: 'Contraer Sentadilla' }),
    );
    await user.click(
      screen.getByRole('button', { name: 'Finalizar entrenamiento' }),
    );
    const input = await editor('Sentadilla').findByRole('spinbutton', {
      name: 'Cantidad',
    });
    expect(
      await editor('Sentadilla').findByText(/cantidad entera mayor/),
    ).toBeVisible();
    expect(input).toHaveFocus();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('contrae la guía y conserva el día, la semana y la carga realizada', async () => {
    renderEntrenar();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole('button', { name: 'Agregar Sentadilla' }),
    );
    await user.type(editor('Sentadilla').getByLabelText('Cantidad'), '7');
    await user.type(screen.getByLabelText('Comentario (opcional)'), 'Bien');
    await user.selectOptions(screen.getByLabelText('Día de guía'), '2');
    await user.selectOptions(screen.getByLabelText('Semana de guía'), '2');
    await user.click(
      screen.getByRole('button', { name: 'Contraer guía del plan' }),
    );
    expect(screen.queryByRole('combobox', { name: 'Día de guía' })).toBeNull();
    await user.click(
      screen.getByRole('button', { name: 'Expandir guía del plan' }),
    );
    expect(screen.getByLabelText('Día de guía')).toHaveValue('2');
    expect(screen.getByLabelText('Semana de guía')).toHaveValue('2');
    expect(screen.getByRole('button', { name: 'Agregar Remo' })).toBeEnabled();
    expect(screen.getByText(/3 series de 12/)).toBeVisible();
    expect(editor('Sentadilla').getByLabelText('Cantidad')).toHaveValue(7);
    expect(screen.getByLabelText('Comentario (opcional)')).toHaveValue('Bien');
  });
});
