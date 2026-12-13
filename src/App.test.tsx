import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import type { SesionOtorgada } from './features/auth/auth.types';
import { AuthContext } from './features/auth/context/AuthContext';
import { AuthProvider } from './features/auth/context/AuthProvider';
import { api } from './lib/api';
import { ApiError } from './lib/apiError';

const user: SesionOtorgada = {
  id: 1,
  email: 'alumno@example.test',
  rol: 'Alumno',
  permisos: [],
};

function renderApp(
  path: string,
  session: Partial<React.ContextType<typeof AuthContext>> = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext
        value={{
          user,
          isLoading: false,
          error: null,
          logout: vi.fn<() => Promise<void>>(),
          updateSession: vi.fn<() => void>(),
          ...session,
        }}
      >
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </AuthContext>
    </QueryClientProvider>,
  );
}

describe('application navigation', () => {
  it('redirects an anonymous account visit to login', async () => {
    const get = vi
      .spyOn(api, 'get')
      .mockRejectedValue(new ApiError('Sesión ausente', 401, { kind: 'http' }));
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    try {
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={['/mi-cuenta']}>
            <AuthProvider>
              <App />
            </AuthProvider>
          </MemoryRouter>
        </QueryClientProvider>,
      );

      expect(get).toHaveBeenCalledWith('/auth/me', expect.anything());
      expect(
        await screen.findByRole('heading', { name: 'Iniciar sesión' }),
      ).toBeVisible();
      expect(screen.queryByRole('alert')).toBeNull();
    } finally {
      get.mockRestore();
    }
  });

  it('shows the branded loading status and keeps private navigation unavailable during session verification', () => {
    renderApp('/', { user: null, isLoading: true });
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('img', { name: 'HercFit' })).toBeVisible();
    expect(main.getByRole('status')).toHaveTextContent('Comprobando sesión');
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it.each([
    ['/', new Error('offline')],
    [
      '/mi-cuenta',
      new ApiError('Servidor no disponible', 503, { kind: 'http' }),
    ],
    ['/login', new Error('offline')],
  ])(
    'shows the session warning and login form when verification fails at %s',
    async (path, error) => {
      renderApp(path, { user: null, error });
      expect(
        await screen.findByRole('heading', { name: 'Iniciar sesión' }),
      ).toBeVisible();
      expect(screen.getByRole('alert')).toHaveTextContent(
        'No pudimos comprobar tu sesión',
      );
      expect(screen.getByRole('button', { name: 'Ingresar' })).toBeEnabled();
      expect(screen.queryByRole('navigation')).toBeNull();
    },
  );

  it('opens Inicio after a successful login following a failed session check', async () => {
    const get = vi.spyOn(api, 'get').mockRejectedValue(new Error('offline'));
    const post = vi.spyOn(api, 'post').mockResolvedValue(user);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const keyboard = userEvent.setup();

    try {
      render(
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <MemoryRouter initialEntries={['/mi-cuenta']}>
              <App />
            </MemoryRouter>
          </AuthProvider>
        </QueryClientProvider>,
      );

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'No pudimos comprobar tu sesión',
      );
      await keyboard.type(
        screen.getByLabelText('Correo electrónico'),
        user.email,
      );
      const password = screen.getByLabelText('Contraseña');
      expect(password).toHaveAttribute('type', 'password');
      expect(password).toHaveAttribute('autocomplete', 'current-password');
      await keyboard.type(password, 'ejemplo123');
      await keyboard.click(
        screen.getByRole('button', { name: 'Mostrar contraseña' }),
      );
      expect(password).toHaveAttribute('type', 'text');
      expect(password).toHaveValue('ejemplo123');
      expect(post).not.toHaveBeenCalled();
      await keyboard.click(screen.getByRole('button', { name: 'Ingresar' }));
      expect(post).toHaveBeenCalledExactlyOnceWith('/auth/login', {
        email: user.email,
        password: 'ejemplo123',
      });
      expect(
        await screen.findByRole('heading', { name: 'Inicio' }),
      ).toBeVisible();
      expect(screen.queryByRole('alert')).toBeNull();
    } finally {
      get.mockRestore();
      post.mockRestore();
    }
  });

  it('keeps Inicio and Mi cuenta available for a role without a configured menu', () => {
    renderApp('/', { user: { ...user, rol: 'Colaborador' } });
    expect(screen.getByRole('heading', { name: 'Inicio' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Mi cuenta' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Entrenar' })).toBeNull();
    expect(screen.getByText('No hay secciones disponibles.')).toBeVisible();
  });

  it('lets an authenticated user open Mi cuenta with the keyboard and keeps navigation mounted', async () => {
    renderApp('/');
    const navigation = screen.getByRole('navigation');
    const keyboard = userEvent.setup();
    await keyboard.tab();
    expect(screen.getByRole('link', { name: 'Mi cuenta' })).toHaveFocus();
    await keyboard.keyboard('{Enter}');
    expect(
      await screen.findByRole('heading', { name: 'Mi cuenta' }),
    ).toBeVisible();
    expect(screen.getByText(user.email)).toBeVisible();
    expect(screen.getByText(user.rol)).toBeVisible();
    expect(screen.getByRole('navigation')).toBe(navigation);
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('HU 8 blocks direct access and hides Entrenar without permission', async () => {
    renderApp('/entrenar');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No tenés permiso para registrar entrenamientos.',
    );
    expect(screen.queryByRole('link', { name: 'Entrenar' })).toBeNull();
  });

  it.each([
    ['Profesor', ['Mis alumnos', 'Alumnos sin plan o por vencer']],
    ['Administrador', ['Alumnos', 'Profesores']],
  ] as const)(
    'does not expose Catálogo to %s and redirects its direct route',
    async (rol, links) => {
      renderApp('/catalogo', { user: { ...user, rol, permisos: [] } });
      expect(
        await screen.findByRole('heading', { name: 'Inicio' }),
      ).toBeVisible();
      const navigation = within(screen.getByRole('navigation'));
      for (const link of links) {
        expect(navigation.getByRole('link', { name: link })).toBeVisible();
      }
      expect(navigation.queryByRole('link', { name: 'Catálogo' })).toBeNull();
    },
  );
});
