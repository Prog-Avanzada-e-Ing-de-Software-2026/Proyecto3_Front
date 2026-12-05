import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../lib/apiError';
import { renderFlow } from './restauracion.test-support';

afterEach(() => {
  vi.restoreAllMocks();
});

const confirmUrl = '/auth/password-reset/confirm';
const confirmPage = '/restaurar-contrasena';

async function enterPasswords(
  keyboard: ReturnType<typeof userEvent.setup>,
  password: string,
  confirmation = password,
) {
  const newPassword = screen.getByLabelText('Nueva contraseña');
  const repeated = screen.getByLabelText('Confirmar contraseña');
  await keyboard.clear(newPassword);
  await keyboard.type(newPassword, password);
  await keyboard.clear(repeated);
  await keyboard.type(repeated, confirmation);
}

describe('HU 15: confirmación de restauración', () => {
  it('sin token no muestra el formulario y permite pedir otro enlace', async () => {
    const { keyboard, post } = renderFlow(confirmPage);
    expect(screen.queryByLabelText('Nueva contraseña')).not.toBeInTheDocument();
    await keyboard.click(
      screen.getByRole('link', { name: 'Solicitar otro enlace' }),
    );
    expect(
      await screen.findByRole('heading', {
        name: 'Solicitar enlace de restauración',
      }),
    ).toBeVisible();
    expect(post).not.toHaveBeenCalled();
  });

  it.each([
    ['corta', 'corta', 'Nueva contraseña'],
    ['longitud-vale', 'otra-distinta', 'Confirmar contraseña'],
  ])(
    'rechaza una contraseña corta o una confirmación distinta',
    async (password, confirmation, invalidField) => {
      const { keyboard, post } = renderFlow(
        `${confirmPage}?token=opaque-value`,
      );
      await enterPasswords(keyboard, password, confirmation);
      await keyboard.click(
        screen.getByRole('button', { name: 'Restaurar contraseña' }),
      );
      expect(await screen.findByRole('alert')).toBeVisible();
      expect(screen.getByLabelText(invalidField)).toHaveAttribute(
        'aria-invalid',
        'true',
      );
      expect(post).not.toHaveBeenCalled();
    },
  );

  it('envía solo el token y la contraseña intacta, acepta la respuesta vacía y no inicia sesión', async () => {
    const { keyboard, post, updateSession } = renderFlow(
      `${confirmPage}?token=opaque-value`,
    );
    let accept!: () => void;
    post.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          accept = () => resolve(undefined);
        }),
    );
    await enterPasswords(keyboard, '  nueva clave  ');
    await keyboard.click(
      screen.getByRole('button', { name: 'Restaurar contraseña' }),
    );
    expect(
      await screen.findByRole('button', { name: 'Restaurando…' }),
    ).toBeDisabled();
    expect(post).toHaveBeenCalledExactlyOnceWith(confirmUrl, {
      token: 'opaque-value',
      newPassword: '  nueva clave  ',
    });
    accept();
    expect(
      await screen.findByText('La contraseña se restableció correctamente'),
    ).toBeVisible();
    expect(screen.queryByLabelText('Nueva contraseña')).not.toBeInTheDocument();
    await keyboard.click(
      screen.getByRole('link', { name: 'Volver a iniciar sesión' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Iniciar sesión' }),
    ).toBeVisible();
    expect(updateSession).not.toHaveBeenCalled();
    expect(post).toHaveBeenCalledTimes(1);
  });

  it('ofrece otro enlace si el backend declara el token inválido', async () => {
    const { keyboard, post } = renderFlow(`${confirmPage}?token=opaque-value`);
    post.mockRejectedValueOnce(
      new ApiError('Detalle opaco', 400, {
        kind: 'http',
        code: 'TOKEN_RESTAURACION_INVALIDO',
      }),
    );
    await enterPasswords(keyboard, 'primera clave');
    await keyboard.click(
      screen.getByRole('button', { name: 'Restaurar contraseña' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El enlace no es válido',
    );
    expect(
      screen.getByRole('link', { name: 'Solicitar otro enlace' }),
    ).toBeVisible();
    expect(screen.queryByLabelText('Nueva contraseña')).not.toBeInTheDocument();
  });

  it.each([
    [
      'CREDENCIAL_DEBIL',
      'newPassword',
      'La contraseña debe tener al menos 8 caracteres.',
    ],
    ['SOLICITUD_INVALIDA', 'newPassword', 'Revisá la contraseña nueva.'],
    [
      'SOLICITUD_INVALIDA',
      'token',
      'No se pudo confirmar el formato de los datos.',
    ],
  ])(
    'permite corregir tras %s en %s sin reflejar datos sensibles',
    async (code, campo, message) => {
      const { keyboard, post } = renderFlow(
        `${confirmPage}?token=opaque%2Bvalue`,
      );
      post
        .mockRejectedValueOnce(
          new ApiError('Detalle opaco', 400, {
            kind: 'http',
            code,
            details: [{ campo, mensaje: 'Detalle interno' }],
          }),
        )
        .mockResolvedValueOnce(undefined);
      await enterPasswords(keyboard, 'primera clave');
      await keyboard.click(
        screen.getByRole('button', { name: 'Restaurar contraseña' }),
      );
      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent(message);
      expect(screen.getByLabelText('Nueva contraseña')).toHaveAttribute(
        'aria-invalid',
        String(campo === 'newPassword'),
      );
      const password = screen.getByLabelText('Nueva contraseña');
      expect(document.activeElement === password).toBe(campo === 'newPassword');
      expect(password).toHaveAccessibleDescription(
        campo === 'newPassword'
          ? `Usá al menos 8 caracteres. ${message}`
          : 'Usá al menos 8 caracteres.',
      );
      expect(alert).not.toHaveTextContent('Detalle interno');
      await enterPasswords(keyboard, 'segunda clave');
      await keyboard.click(
        screen.getByRole('button', { name: 'Restaurar contraseña' }),
      );
      expect(
        await screen.findByText('La contraseña se restableció correctamente'),
      ).toBeVisible();
      expect(post).toHaveBeenLastCalledWith(confirmUrl, {
        token: 'opaque+value',
        newPassword: 'segunda clave',
      });
    },
  );

  it.each([0, 503])(
    'no reenvía automáticamente si no se conoce el resultado (%s)',
    async (status) => {
      const { keyboard, post } = renderFlow(
        `${confirmPage}?token=opaque-value`,
      );
      post.mockRejectedValue(new ApiError('Detalle opaco', status));
      await enterPasswords(keyboard, 'primera clave');
      await keyboard.click(
        screen.getByRole('button', { name: 'Restaurar contraseña' }),
      );
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Probá iniciar sesión con la contraseña nueva',
      );
      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: 'Restaurar contraseña' }),
        ).toBeEnabled(),
      );
      expect(post).toHaveBeenCalledTimes(1);
      expect(
        screen.queryByText('La contraseña se restableció correctamente'),
      ).not.toBeInTheDocument();
    },
  );
});
