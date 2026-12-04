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

describe('session refresh and error logging policies', () => {
  async function loadApiWithAdapter(adapter: AxiosAdapter) {
    const { default: axios } = await import('axios');
    const create = axios.create.bind(axios);
    vi.spyOn(axios, 'create').mockImplementation((config) =>
      create({ ...config, adapter }),
    );
    return (await import('./api')).api;
  }

  const unauthorized: AxiosAdapter = async (config) => {
    throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
      data: { message: 'Unauthorized' },
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config,
    });
  };

  it.each([
    ['/auth/password-reset/request', false],
    ['/auth/password-reset/confirm', false],
    ['/auth/login', true],
    ['/auth/refresh', true],
    ['/auth/logout', true],
  ])('does not refresh or replay a 401 from %s', async (url, logsError) => {
    vi.stubEnv('DEV', true);
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const adapter = vi.fn<AxiosAdapter>(unauthorized);
    const api = await loadApiWithAdapter(adapter);

    await expect(api.post(url, {})).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
    });
    expect(adapter.mock.calls.map(([config]) => config.url)).toEqual([url]);
    expect(log).toHaveBeenCalledTimes(logsError ? 1 : 0);
  });

  it('renews the session and retries a protected request after a 401', async () => {
    const adapter = vi
      .fn<AxiosAdapter>(async (config) => ({
        data: config.url === '/auth/me' ? { id: 1 } : undefined,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }))
      .mockImplementationOnce(unauthorized);
    const api = await loadApiWithAdapter(adapter);

    await expect(api.get('/auth/me')).resolves.toEqual({ id: 1 });
    expect(adapter.mock.calls.map(([config]) => config.url)).toEqual([
      '/auth/me',
      '/auth/refresh',
      '/auth/me',
    ]);
    expect(adapter.mock.calls.every(([config]) => config.withCredentials)).toBe(
      true,
    );
  });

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
