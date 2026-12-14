import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter, Link } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import App from '../../../App';
import { api } from '../../../lib/api';
import { ApiError } from '../../../lib/apiError';

describe('HU 15: apertura del enlace en el navegador', () => {
  it('reemplaza la entrada del historial y no recupera el token al remontar', async () => {
    const initialState = window.history.state;
    const initialUrl = window.location.href;
    window.history.pushState(
      null,
      '',
      '/restaurar-contrasena?token=opaque&source=email#top',
    );
    const historyLength = window.history.length;
    const post = vi.spyOn(api, 'post');
    const load = () =>
      render(
        <QueryClientProvider client={new QueryClient()}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </QueryClientProvider>,
      );

    try {
      const first = load();
      expect(await screen.findByLabelText('Nueva contraseña')).toBeVisible();
      await waitFor(() => expect(window.location.search).toBe('?source=email'));
      expect(window.location.hash).toBe('#top');
      expect(window.history.length).toBe(historyLength);
      expect(JSON.stringify(window.history.state)).not.toContain('opaque');
      first.unmount();

      load();
      expect(
        screen.getByRole('link', { name: 'Solicitar otro enlace' }),
      ).toBeVisible();
      expect(
        screen.queryByLabelText('Nueva contraseña'),
      ).not.toBeInTheDocument();
      expect(post).not.toHaveBeenCalled();
    } finally {
      post.mockRestore();
      window.history.replaceState(initialState, '', initialUrl);
    }
  });

  it.each(['success', 'invalid'] as const)(
    'ignora el resultado tardío %s cuando ya está activo otro enlace',
    async (outcome) => {
      const initialState = window.history.state;
      const initialUrl = window.location.href;
      window.history.pushState(
        null,
        '',
        '/restaurar-contrasena?token=fixture-a',
      );
      const keyboard = userEvent.setup();
      let acceptFirst!: () => void;
      let rejectFirst!: (error: ApiError) => void;
      const firstRequest = new Promise<undefined>((resolve, reject) => {
        acceptFirst = () => resolve(undefined);
        rejectFirst = reject;
      });
      const post = vi
        .spyOn(api, 'post')
        .mockImplementationOnce(() => firstRequest)
        .mockResolvedValueOnce(undefined);

      try {
        render(
          <QueryClientProvider client={new QueryClient()}>
            <BrowserRouter>
              <Link to="/restaurar-contrasena?token=fixture-b&source=email#top">
                Abrir segundo enlace
              </Link>
              <App />
            </BrowserRouter>
          </QueryClientProvider>,
        );
        await keyboard.type(
          screen.getByLabelText('Nueva contraseña'),
          'primera clave',
        );
        await keyboard.type(
          screen.getByLabelText('Confirmar contraseña'),
          'primera clave',
        );
        await keyboard.click(
          screen.getByRole('button', { name: 'Mostrar contraseña nueva' }),
        );
        await keyboard.click(
          screen.getByRole('button', { name: 'Restaurar contraseña' }),
        );
        expect(
          await screen.findByRole('button', { name: 'Restaurando…' }),
        ).toBeDisabled();
        expect(post).toHaveBeenCalledExactlyOnceWith(
          '/auth/password-reset/confirm',
          {
            token: 'fixture-a',
            newPassword: 'primera clave',
          },
        );

        await keyboard.click(
          screen.getByRole('link', { name: 'Abrir segundo enlace' }),
        );
        expect(window.location.search).toBe('?source=email');
        expect(window.location.hash).toBe('#top');
        expect(JSON.stringify(window.history.state)).not.toContain('fixture-b');
        const password = screen.getByLabelText('Nueva contraseña');
        const confirmation = screen.getByLabelText('Confirmar contraseña');
        expect(password).toHaveValue('');
        expect(password).toHaveAttribute('type', 'password');
        expect(confirmation).toHaveValue('');
        expect(
          screen.getByRole('button', { name: 'Restaurar contraseña' }),
        ).toBeEnabled();

        await act(async () => {
          if (outcome === 'success') {
            acceptFirst();
          } else {
            rejectFirst(
              new ApiError('Detalle opaco', 400, {
                kind: 'http',
                code: 'TOKEN_RESTAURACION_INVALIDO',
              }),
            );
          }
        });

        expect(screen.getByLabelText('Nueva contraseña')).toBe(password);
        expect(screen.getByLabelText('Confirmar contraseña')).toBe(
          confirmation,
        );
        expect(
          screen.queryByText('La contraseña se restableció correctamente'),
        ).not.toBeInTheDocument();
        expect(
          screen.queryByText('El enlace no es válido.'),
        ).not.toBeInTheDocument();
        expect(post).toHaveBeenCalledTimes(1);

        await keyboard.type(password, 'segunda clave');
        await keyboard.type(confirmation, 'segunda clave');
        await keyboard.click(
          screen.getByRole('button', { name: 'Restaurar contraseña' }),
        );
        expect(
          await screen.findByText('La contraseña se restableció correctamente'),
        ).toBeVisible();
        expect(post).toHaveBeenCalledTimes(2);
        expect(post).toHaveBeenLastCalledWith('/auth/password-reset/confirm', {
          token: 'fixture-b',
          newPassword: 'segunda clave',
        });
      } finally {
        post.mockRestore();
        window.history.replaceState(initialState, '', initialUrl);
      }
    },
  );
});
