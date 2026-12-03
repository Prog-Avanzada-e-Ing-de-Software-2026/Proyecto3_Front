import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import App from '../../../App';
import { api } from '../../../lib/api';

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
});
