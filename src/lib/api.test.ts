import { AxiosError } from 'axios';
import type { AxiosAdapter, AxiosResponse } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe('api', () => {
  it.each([
    [undefined, '/api/auth/me'],
    ['', '/api/auth/me'],
    ['https://backend.example/api', 'https://backend.example/api/auth/me'],
  ])(
    'resolves the session URL with VITE_API_URL=%s',
    async (baseUrl, expectedUrl) => {
      vi.stubEnv('VITE_API_URL', baseUrl);
      const [{ default: axios }, { api }] = await Promise.all([
        import('axios'),
        import('./api'),
      ]);
      const adapter: AxiosAdapter = async (config) => ({
        data: { url: axios.getUri(config), timeout: config.timeout },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      await expect(api.get('/auth/me', { adapter })).resolves.toEqual({
        url: expectedUrl,
        timeout: 10_000,
      });
    },
  );

  it('preserves the validation code, request ID and field details from a 400 response', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { api } = await import('./api');
    const body = {
      statusCode: 400,
      code: 'SOLICITUD_INVALIDA',
      message: 'La solicitud no es válida.',
      requestId: 'request-1',
      errores: [{ campo: 'email', mensaje: 'Ingresá un email válido.' }],
    };
    const adapter: AxiosAdapter = async (config) => {
      const response: AxiosResponse = {
        data: body,
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config,
      };
      throw new AxiosError(
        'Bad Request',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        response,
      );
    };

    await expect(
      api.post('/auth/login', {}, { adapter }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      code: body.code,
      message: body.message,
      requestId: body.requestId,
      details: body.errores,
    });
  });
});

describe('public restoration endpoints', () => {
  it.each(['/auth/password-reset/request', '/auth/password-reset/confirm'])(
    'does not renew a session or log a failed restoration request to %s',
    async (url) => {
      vi.stubEnv('DEV', true);
      const log = vi
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);
      const { api } = await import('./api');
      const adapter = vi.fn<AxiosAdapter>(async (config) => {
        throw new AxiosError(
          'Unauthorized',
          'ERR_BAD_REQUEST',
          config,
          undefined,
          {
            data: { message: 'Sensitive response' },
            status: 401,
            statusText: 'Unauthorized',
            headers: {},
            config,
          },
        );
      });
      await expect(api.post(url, {}, { adapter })).rejects.toMatchObject({
        status: 401,
      });
      expect(adapter).toHaveBeenCalledTimes(1);
      expect(log).not.toHaveBeenCalled();
    },
  );

  it('continues to log ordinary API errors in development', async () => {
    vi.stubEnv('DEV', true);
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { api } = await import('./api');
    const adapter: AxiosAdapter = async (config) => {
      throw new AxiosError('Invalid', 'ERR_BAD_REQUEST', config, undefined, {
        data: { message: 'Invalid' },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config,
      });
    };
    await expect(
      api.post('/auth/login', {}, { adapter }),
    ).rejects.toMatchObject({ status: 400 });
    expect(log).toHaveBeenCalledTimes(1);
  });
});
