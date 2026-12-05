import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { renderFlow } from './restauracion.test-support';

afterEach(() => {
  vi.restoreAllMocks();
});

const requestUrl = '/auth/password-reset/request';
const requestPage = '/solicitar-restauracion';
const neutral =
  'Si el email corresponde a una cuenta habilitada, recibirás un enlace para restaurar tu contraseña.';

describe('HU 15: solicitud de restauración', () => {
  it.each(['alumno@example.test', 'ausente@example.test'])(
    'muestra la misma aceptación para %s sin habilitar un segundo envío pendiente',
    async (email) => {
      const { keyboard, post } = renderFlow('/login');
      let accept!: (value: { message: string }) => void;
      post.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            accept = resolve;
          }),
      );
      await keyboard.click(
        screen.getByRole('link', { name: 'Olvidé mi contraseña' }),
      );
      await keyboard.type(
        screen.getByRole('textbox', { name: 'Correo electrónico' }),
        email,
      );
      await keyboard.click(
        screen.getByRole('button', { name: 'Enviar enlace' }),
      );
      const pending = await screen.findByRole('button', { name: 'Enviando…' });
      expect(pending).toBeDisabled();
      await keyboard.click(pending);
      expect(post).toHaveBeenCalledExactlyOnceWith(requestUrl, { email });
      accept({ message: neutral });
      expect(await screen.findByText(neutral)).toBeVisible();
    },
  );

  it.each([
    '',
    'sin-arroba',
    `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(63)}.test`,
  ])(
    'no envía un correo vacío, inválido o mayor a 254 caracteres',
    async (email) => {
      const { keyboard, post } = renderFlow(requestPage);
      const field = screen.getByRole('textbox', { name: 'Correo electrónico' });
      if (email) await keyboard.type(field, email);
      await keyboard.click(
        screen.getByRole('button', { name: 'Enviar enlace' }),
      );
      expect(await screen.findByRole('alert')).toBeVisible();
      expect(field).toHaveAttribute('aria-invalid', 'true');
      expect(post).not.toHaveBeenCalled();
    },
  );

  it('asocia errores de validación al correo y permite corregirlo', async () => {
    const { keyboard, post } = renderFlow(requestPage);
    post
      .mockRejectedValueOnce(
        new ApiError('No válida', 400, {
          kind: 'http',
          code: 'SOLICITUD_INVALIDA',
          details: [{ campo: 'email', mensaje: 'Revisá el correo.' }],
        }),
      )
      .mockResolvedValueOnce({ message: neutral });
    const field = screen.getByRole('textbox', { name: 'Correo electrónico' });
    await keyboard.type(field, 'alumno@example.test');
    await keyboard.click(screen.getByRole('button', { name: 'Enviar enlace' }));
    expect(await screen.findByRole('alert')).toBeVisible();
    expect(field).toHaveAttribute('aria-invalid', 'true');
    await keyboard.clear(field);
    await keyboard.type(field, 'alumno2@example.test');
    await keyboard.click(screen.getByRole('button', { name: 'Enviar enlace' }));
    expect(await screen.findByText(neutral)).toBeVisible();
    expect(post).toHaveBeenLastCalledWith(requestUrl, {
      email: 'alumno2@example.test',
    });
  });

  it.each([0, 503])(
    'permite reintentar manualmente tras un fallo %s',
    async (status) => {
      const { keyboard, post } = renderFlow(requestPage);
      post
        .mockRejectedValueOnce(new ApiError('Error interno', status))
        .mockResolvedValueOnce({ message: neutral });
      await keyboard.type(
        screen.getByRole('textbox', { name: 'Correo electrónico' }),
        'alumno@example.test',
      );
      await keyboard.click(
        screen.getByRole('button', { name: 'Enviar enlace' }),
      );
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'No se pudo solicitar el enlace',
      );
      expect(post).toHaveBeenCalledTimes(1);
      await keyboard.click(
        screen.getByRole('button', { name: 'Enviar enlace' }),
      );
      expect(await screen.findByText(neutral)).toBeVisible();
      expect(post).toHaveBeenCalledTimes(2);
    },
  );
});
