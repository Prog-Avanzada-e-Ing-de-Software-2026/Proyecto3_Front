import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { api } from '../../../lib/api';
import { ConfirmRestauracionForm } from './ConfirmRestauracionForm';

afterEach(() => {
  vi.restoreAllMocks();
});

function renderForm() {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <ConfirmRestauracionForm
        token="fixture-token"
        onFinish={() => undefined}
      />
    </QueryClientProvider>,
  );
}

it('muestra y vuelve a ocultar la contraseña nueva sin cambiarla ni enviar el formulario', async () => {
  const keyboard = userEvent.setup();
  const post = vi.spyOn(api, 'post').mockResolvedValue(undefined);
  renderForm();

  const password = screen.getByLabelText('Nueva contraseña');
  const confirmation = screen.getByLabelText('Confirmar contraseña');
  expect(password).toHaveAttribute('type', 'password');
  expect(confirmation).toHaveAttribute('type', 'password');

  const value = '  clave de prueba  ';
  await keyboard.type(confirmation, value);
  await keyboard.type(password, value);
  await keyboard.tab();

  const show = screen.getByRole('button', { name: 'Mostrar contraseña nueva' });
  expect(show).toHaveFocus();
  expect(show).toHaveAttribute('aria-controls', 'restauracion-password');
  await keyboard.keyboard('{Enter}');
  expect(password).toHaveAttribute('type', 'text');
  expect(password).toHaveValue(value);
  expect(confirmation).toHaveAttribute('type', 'password');
  expect(confirmation).toHaveValue(value);

  await keyboard.click(
    screen.getByRole('button', { name: 'Ocultar contraseña nueva' }),
  );
  expect(password).toHaveAttribute('type', 'password');
  expect(password).toHaveValue(value);
  expect(
    screen.getByRole('button', { name: 'Mostrar contraseña nueva' }),
  ).toBeVisible();
  expect(post).not.toHaveBeenCalled();

  await keyboard.click(
    screen.getByRole('button', { name: 'Mostrar contraseña nueva' }),
  );
  await keyboard.click(
    screen.getByRole('button', { name: 'Restaurar contraseña' }),
  );
  await waitFor(() =>
    expect(post).toHaveBeenCalledExactlyOnceWith(
      '/auth/password-reset/confirm',
      {
        token: 'fixture-token',
        newPassword: value,
      },
    ),
  );
});

it('muestra la confirmación sin alterar la contraseña nueva ni enviar el formulario', async () => {
  const keyboard = userEvent.setup();
  const post = vi.spyOn(api, 'post').mockResolvedValue(undefined);
  renderForm();

  const password = screen.getByLabelText('Nueva contraseña');
  const confirmation = screen.getByLabelText('Confirmar contraseña');
  const value = 'clave de prueba';
  await keyboard.type(password, value);
  await keyboard.type(confirmation, value);

  const show = screen.getByRole('button', {
    name: 'Mostrar confirmación de contraseña',
  });
  expect(show).toHaveAttribute('aria-controls', 'restauracion-confirmation');
  await keyboard.click(show);

  expect(confirmation).toHaveAttribute('type', 'text');
  expect(confirmation).toHaveValue(value);
  expect(password).toHaveAttribute('type', 'password');
  expect(password).toHaveValue(value);
  expect(
    screen.getByRole('button', { name: 'Ocultar confirmación de contraseña' }),
  ).toHaveFocus();
  expect(post).not.toHaveBeenCalled();
});
